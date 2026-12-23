const Role = require('../models/Role')
const User = require('../models/User')
const { AppError, asyncHandler, success } = require('../utils/response')
const { PERMISSION_GROUPS, ALL_PERMISSIONS } = require('../utils/permissions')

const list = asyncHandler(async (req, res) => {
  const roles = await Role.find().sort({ builtIn: -1, createdAt: 1 })
  const counts = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }])
  const countMap = counts.reduce((map, row) => {
    if (row._id) map[String(row._id)] = row.count
    return map
  }, {})

  const data = roles.map((role) => ({
    ...role.toObject(),
    userCount: countMap[String(role._id)] || 0
  }))
  success(res, data)
})

const permissionCatalog = asyncHandler(async (req, res) => {
  success(res, PERMISSION_GROUPS)
})

const create = asyncHandler(async (req, res) => {
  const { name, code, description, permissions } = req.body || {}
  if (!name || !code) throw new AppError('角色名称和编码为必填项', 400)

  const role = await Role.create({
    name,
    code,
    description,
    permissions: Array.isArray(permissions)
      ? permissions.filter((item) => ALL_PERMISSIONS.includes(item))
      : []
  })
  success(res, role, '新增角色成功')
})

const update = asyncHandler(async (req, res) => {
  const role = await Role.findById(req.params.id)
  if (!role) throw new AppError('角色不存在', 404)

  const { name, code, description, permissions } = req.body || {}
  if (role.builtIn && code && code !== role.code) {
    throw new AppError('内置角色的编码不允许修改', 400)
  }

  role.name = name ?? role.name
  role.code = code ?? role.code
  role.description = description ?? role.description
  if (Array.isArray(permissions)) {
    role.permissions = permissions.filter((item) => ALL_PERMISSIONS.includes(item))
  }
  await role.save()
  success(res, role, '更新角色成功')
})

const remove = asyncHandler(async (req, res) => {
  const role = await Role.findById(req.params.id)
  if (!role) throw new AppError('角色不存在', 404)
  if (role.builtIn) throw new AppError('内置角色不允许删除', 400)

  const userCount = await User.countDocuments({ role: role._id })
  if (userCount > 0) throw new AppError('该角色下仍有系统用户，无法删除', 400)

  await role.deleteOne()
  success(res, null, '删除角色成功')
})

module.exports = { list, permissionCatalog, create, update, remove }
