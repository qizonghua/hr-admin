const { AppError, asyncHandler, success } = require('../utils/response')
const { signToken } = require('../utils/jwt')
const { getPublicKey, decrypt } = require('../utils/rsa')
const { serializeUser } = require('../utils/serialize')
const User = require('../models/User')

/**
 * 获取 RSA 公钥，前端用它对密码加密
 */
const publicKey = asyncHandler(async (req, res) => {
  success(res, { publicKey: getPublicKey() }, '获取公钥成功')
})

const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body || {}
  if (!username || !password) throw new AppError('请输入用户名和密码', 400)

  let plainPassword
  try {
    plainPassword = decrypt(password)
  } catch (err) {
    throw new AppError('密码解密失败，请刷新页面后重试', 400)
  }
  if (!plainPassword) throw new AppError('密码不能为空', 400)

  const user = await User.findOne({ username: String(username).trim() })
    .select('+password')
    .populate('role')

  if (!user) throw new AppError('用户名或密码错误', 401)
  if (user.status !== 'active') throw new AppError('账号已被禁用，请联系管理员', 403)

  const matched = await user.comparePassword(plainPassword)
  if (!matched) throw new AppError('用户名或密码错误', 401)

  const token = signToken({ id: String(user._id), username: user.username })
  user.lastLoginAt = new Date()
  await user.save({ validateBeforeSave: false })

  success(
    res,
    {
      token,
      tokenType: 'Bearer',
      user: serializeUser(user)
    },
    '登录成功'
  )
})

const profile = asyncHandler(async (req, res) => {
  success(res, { user: serializeUser(req.user) }, '获取用户信息成功')
})

const updatePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body || {}
  if (!oldPassword || !newPassword) throw new AppError('请输入原密码和新密码', 400)

  let oldPlain
  let newPlain
  try {
    oldPlain = decrypt(oldPassword)
    newPlain = decrypt(newPassword)
  } catch (err) {
    throw new AppError('密码解密失败，请刷新页面后重试', 400)
  }

  if (newPlain.length < 6) throw new AppError('新密码长度不能少于 6 位', 400)

  const user = await User.findById(req.user._id).select('+password')
  const matched = await user.comparePassword(oldPlain)
  if (!matched) throw new AppError('原密码不正确', 400)

  user.password = newPlain
  await user.save()
  success(res, null, '密码修改成功，请重新登录')
})

const logout = asyncHandler(async (req, res) => {
  // JWT 无状态，注销由前端清除 token 完成，这里仅作为统一入口
  success(res, null, '已退出登录')
})

module.exports = { publicKey, login, profile, updatePassword, logout }
