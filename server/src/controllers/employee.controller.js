const Employee = require('../models/Employee')
const Department = require('../models/Department')
const Position = require('../models/Position')
const { AppError, asyncHandler, success } = require('../utils/response')
const { toRegExp, parsePagination } = require('../utils/helpers')

const EDITABLE_FIELDS = [
  'empNo',
  'name',
  'gender',
  'birthDate',
  'idCard',
  'phone',
  'email',
  'department',
  'position',
  'hireDate',
  'employmentStatus',
  'education',
  'address',
  'emergencyContact',
  'remark'
]

function pickPayload(body) {
  const data = {}
  EDITABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field]
  })
  if (data.department === '' || data.department === null) data.department = null
  if (data.position === '' || data.position === null) data.position = null
  return data
}

async function assertRelations(data) {
  if (data.department) {
    const exists = await Department.exists({ _id: data.department })
    if (!exists) throw new AppError('所选部门不存在', 400)
  }
  if (data.position) {
    const exists = await Position.exists({ _id: data.position })
    if (!exists) throw new AppError('所选岗位不存在', 400)
  }
}

const list = asyncHandler(async (req, res) => {
  const { page, pageSize, skip } = parsePagination(req.query)
  const { keyword = '', department = '', position = '', employmentStatus = '' } = req.query

  const filter = {}
  if (keyword.trim()) {
    const regex = toRegExp(keyword.trim())
    filter.$or = [{ name: regex }, { empNo: regex }, { phone: regex }, { email: regex }]
  }
  if (department) filter.department = department
  if (position) filter.position = position
  if (employmentStatus) filter.employmentStatus = employmentStatus

  const [listData, total] = await Promise.all([
    Employee.find(filter)
      .populate('department', 'name')
      .populate('position', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Employee.countDocuments(filter)
  ])

  success(res, { list: listData, total, page, pageSize })
})

const detail = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id)
    .populate('department', 'name')
    .populate('position', 'name')
  if (!employee) throw new AppError('员工不存在', 404)
  success(res, employee)
})

const options = asyncHandler(async (req, res) => {
  const employees = await Employee.find({}, 'name empNo department')
    .sort({ createdAt: -1 })
    .limit(500)
  success(res, employees)
})

const create = asyncHandler(async (req, res) => {
  const data = pickPayload(req.body || {})
  if (!data.empNo || !data.name || !data.phone) {
    throw new AppError('工号、姓名、手机号为必填项', 400)
  }
  await assertRelations(data)
  const employee = await Employee.create(data)
  success(res, employee, '新增员工成功')
})

const update = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id)
  if (!employee) throw new AppError('员工不存在', 404)

  const data = pickPayload(req.body || {})
  await assertRelations(data)

  Object.assign(employee, data)
  await employee.save()
  success(res, employee, '更新员工信息成功')
})

const remove = asyncHandler(async (req, res) => {
  const employee = await Employee.findByIdAndDelete(req.params.id)
  if (!employee) throw new AppError('员工不存在', 404)
  success(res, null, '删除员工成功')
})

module.exports = { list, detail, options, create, update, remove }
