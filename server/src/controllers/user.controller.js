const User = require('../models/User')
const Role = require('../models/Role')
const { AppError, asyncHandler, success } = require('../utils/response')
const { toRegExp, parsePagination } = require('../utils/helpers')
const { decrypt } = require('../utils/rsa')
const { serializeUser } = require('../utils/serialize')

const list = asyncHandler(async (req, res) => {
  const { page, pageSize, skip } = parsePagination(req.query)
  const { keyword = '', role = '', status = '' } = req.query

  const filter = {}
  if (keyword.trim()) {
    const regex = toRegExp(keyword.trim())
    filter.$or = [{ username: regex }, { name: regex }, { phone: regex }]
  }
  if (role) filter.role = role
  if (status) filter.status = status

  const [users, total] = await Promise.all([
    User.find(filter).populate('role').sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    User.countDocuments(filter)
  ])

  success(res, { list: users.map(serializeUser), total, page, pageSize })
})

const create = asyncHandler(async (req, res) => {
  const { username, password, name, email, phone, role, status } = req.body || {}
  if (!username || !password || !name || !role) {
    throw new AppError('用户名、密码、姓名、角色为必填项', 400)
  }

  let plainPassword
  try {
    plainPassword = decrypt(password)
  } catch (err) {
    throw new AppError('密码解密失败，请刷新页面后重试', 400)
  }
  if (plainPassword.length < 6) throw new AppError('密码长度不能少于 6 位', 400)

  const roleExists = await Role.exists({ _id: role })
  if (!roleExists) throw new AppError('所选角色不存在', 400)

  const user = await User.create({
    username: String(username).trim(),
    password: plainPassword,
    name,
    email,
    phone,
    role,
    status: status || 'active'
  })
  const created = await User.findById(user._id).populate('role')
  success(res, serializeUser(created), '新增系统用户成功')
})

const update = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new AppError('用户不存在', 404)

  const { name, email, phone, role, status } = req.body || {}
  if (String(user._id) === String(req.user._id) && status === 'disabled') {
    throw new AppError('不能禁用当前登录账号', 400)
  }
  if (role) {
    const roleExists = await Role.exists({ _id: role })
    if (!roleExists) throw new AppError('所选角色不存在', 400)
  }

  user.name = name ?? user.name
  user.email = email ?? user.email
  user.phone = phone ?? user.phone
  user.role = role || user.role
  user.status = status || user.status
  await user.save()

  const updated = await User.findById(user._id).populate('role')
  success(res, serializeUser(updated), '更新系统用户成功')
})

const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('+password')
  if (!user) throw new AppError('用户不存在', 404)

  let plainPassword
  try {
    plainPassword = decrypt((req.body || {}).password)
  } catch (err) {
    throw new AppError('密码解密失败，请刷新页面后重试', 400)
  }
  if (!plainPassword || plainPassword.length < 6) {
    throw new AppError('密码长度不能少于 6 位', 400)
  }

  user.password = plainPassword
  await user.save()
  success(res, null, '重置密码成功')
})

const remove = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('role')
  if (!user) throw new AppError('用户不存在', 404)
  if (String(user._id) === String(req.user._id)) throw new AppError('不能删除当前登录账号', 400)
  if (user.username === 'admin') throw new AppError('系统内置管理员账号不允许删除', 400)

  await user.deleteOne()
  success(res, null, '删除系统用户成功')
})

module.exports = { list, create, update, resetPassword, remove }
