const Position = require('../models/Position')
const Employee = require('../models/Employee')
const Department = require('../models/Department')
const { AppError, asyncHandler, success } = require('../utils/response')
const { toRegExp, parsePagination } = require('../utils/helpers')

const list = asyncHandler(async (req, res) => {
  const { page, pageSize, skip } = parsePagination(req.query)
  const { keyword = '', department = '', status = '' } = req.query

  const filter = {}
  if (keyword.trim()) {
    const regex = toRegExp(keyword.trim())
    filter.$or = [{ name: regex }, { code: regex }]
  }
  if (department) filter.department = department
  if (status) filter.status = status

  const [listData, total] = await Promise.all([
    Position.find(filter)
      .populate('department', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Position.countDocuments(filter)
  ])

  success(res, { list: listData, total, page, pageSize })
})

const options = asyncHandler(async (req, res) => {
  const filter = { status: 'active' }
  if (req.query.department) filter.department = req.query.department
  const positions = await Position.find(filter, 'name code department').sort({ createdAt: -1 })
  success(res, positions)
})

const create = asyncHandler(async (req, res) => {
  const { name, code, department, category, level, headcount, status, description } = req.body || {}
  if (!name || !code) throw new AppError('岗位名称和编码为必填项', 400)
  if (department) {
    const exists = await Department.exists({ _id: department })
    if (!exists) throw new AppError('所选部门不存在', 400)
  }
  const position = await Position.create({
    name,
    code,
    department: department || null,
    category,
    level,
    headcount: Number(headcount) || 1,
    status: status || 'active',
    description
  })
  success(res, position, '新增岗位成功')
})

const update = asyncHandler(async (req, res) => {
  const position = await Position.findById(req.params.id)
  if (!position) throw new AppError('岗位不存在', 404)

  const { name, code, department, category, level, headcount, status, description } = req.body || {}
  if (department) {
    const exists = await Department.exists({ _id: department })
    if (!exists) throw new AppError('所选部门不存在', 400)
  }

  Object.assign(position, {
    name: name ?? position.name,
    code: code ?? position.code,
    department: department === undefined ? position.department : department || null,
    category: category ?? position.category,
    level: level ?? position.level,
    headcount: headcount === undefined ? position.headcount : Number(headcount) || 1,
    status: status ?? position.status,
    description: description ?? position.description
  })
  await position.save()
  success(res, position, '更新岗位成功')
})

const remove = asyncHandler(async (req, res) => {
  const position = await Position.findById(req.params.id)
  if (!position) throw new AppError('岗位不存在', 404)

  const employeeCount = await Employee.countDocuments({ position: position._id })
  if (employeeCount > 0) throw new AppError('该岗位下仍有员工，无法删除', 400)

  await position.deleteOne()
  success(res, null, '删除岗位成功')
})

module.exports = { list, options, create, update, remove }
