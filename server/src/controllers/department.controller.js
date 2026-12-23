const Department = require('../models/Department')
const Employee = require('../models/Employee')
const Position = require('../models/Position')
const { AppError, asyncHandler, success } = require('../utils/response')

async function getEmployeeCounts() {
  const rows = await Employee.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }])
  return rows.reduce((map, row) => {
    if (row._id) map[String(row._id)] = row.count
    return map
  }, {})
}

function buildTree(departments, counts) {
  const nodes = departments.map((doc) => ({
    ...doc.toObject(),
    employeeCount: counts[String(doc._id)] || 0,
    children: []
  }))
  const map = new Map(nodes.map((node) => [String(node._id), node]))
  const roots = []
  nodes.forEach((node) => {
    if (node.parent && map.has(String(node.parent))) {
      map.get(String(node.parent)).children.push(node)
    } else {
      roots.push(node)
    }
  })
  const sortNodes = (list) => {
    list.sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'zh-CN'))
    list.forEach((item) => sortNodes(item.children))
  }
  sortNodes(roots)
  return roots
}

const tree = asyncHandler(async (req, res) => {
  const [departments, counts] = await Promise.all([
    Department.find().sort({ sort: 1, createdAt: 1 }),
    getEmployeeCounts()
  ])
  success(res, buildTree(departments, counts))
})

const flatList = asyncHandler(async (req, res) => {
  const departments = await Department.find({ status: 'active' }).sort({ sort: 1, createdAt: 1 })
  success(res, departments)
})

const create = asyncHandler(async (req, res) => {
  const { name, code, parent, leader, phone, sort, status, description } = req.body || {}
  if (!name || !code) throw new AppError('部门名称和编码为必填项', 400)
  if (parent) {
    const parentExists = await Department.exists({ _id: parent })
    if (!parentExists) throw new AppError('上级部门不存在', 400)
  }
  const department = await Department.create({
    name,
    code,
    parent: parent || null,
    leader,
    phone,
    sort: Number(sort) || 0,
    status: status || 'active',
    description
  })
  success(res, department, '新增部门成功')
})

const update = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id)
  if (!department) throw new AppError('部门不存在', 404)

  const { name, code, parent, leader, phone, sort, status, description } = req.body || {}
  if (parent) {
    if (String(parent) === String(department._id)) throw new AppError('上级部门不能选择自己', 400)
    const all = await Department.find({}, 'parent')
    const childrenMap = new Map()
    all.forEach((item) => {
      const key = String(item.parent || '')
      if (!childrenMap.has(key)) childrenMap.set(key, [])
      childrenMap.get(key).push(String(item._id))
    })
    const stack = [String(department._id)]
    const descendants = new Set()
    while (stack.length) {
      const current = stack.pop()
      ;(childrenMap.get(current) || []).forEach((child) => {
        if (!descendants.has(child)) {
          descendants.add(child)
          stack.push(child)
        }
      })
    }
    if (descendants.has(String(parent))) throw new AppError('不能将部门移动到自己的下级部门', 400)
    const parentExists = await Department.exists({ _id: parent })
    if (!parentExists) throw new AppError('上级部门不存在', 400)
  }

  Object.assign(department, {
    name: name ?? department.name,
    code: code ?? department.code,
    parent: parent === undefined ? department.parent : parent || null,
    leader: leader ?? department.leader,
    phone: phone ?? department.phone,
    sort: sort === undefined ? department.sort : Number(sort) || 0,
    status: status ?? department.status,
    description: description ?? department.description
  })
  await department.save()
  success(res, department, '更新部门成功')
})

const remove = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id)
  if (!department) throw new AppError('部门不存在', 404)

  const [childCount, employeeCount, positionCount] = await Promise.all([
    Department.countDocuments({ parent: department._id }),
    Employee.countDocuments({ department: department._id }),
    Position.countDocuments({ department: department._id })
  ])
  if (childCount > 0) throw new AppError('该部门存在下级部门，无法删除', 400)
  if (employeeCount > 0) throw new AppError('该部门下仍有员工，无法删除', 400)
  if (positionCount > 0) throw new AppError('该部门下仍有岗位，无法删除', 400)

  await department.deleteOne()
  success(res, null, '删除部门成功')
})

module.exports = { tree, flatList, create, update, remove }
