const { verifyToken } = require('../utils/jwt')
const User = require('../models/User')
const { AppError } = require('../utils/response')
const { getRolePermissions } = require('../utils/serialize')

/**
 * 校验 JWT，并把最新的用户信息挂载到 req.user
 */
async function authenticate(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) return next(new AppError('未登录或登录状态已失效', 401))

  let payload
  try {
    payload = verifyToken(token)
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? '登录状态已过期，请重新登录' : '登录凭证无效'
    return next(new AppError(message, 401))
  }

  try {
    const user = await User.findById(payload.id).populate('role')
    if (!user) return next(new AppError('账号不存在或已被删除', 401))
    if (user.status !== 'active') return next(new AppError('账号已被禁用，请联系管理员', 403))
    req.user = user
    req.permissions = getRolePermissions(user.role)
    next()
  } catch (err) {
    next(err)
  }
}

/**
 * 权限点校验：超级管理员直接放行，其余按角色权限点判断
 */
function requirePermission(code) {
  return (req, res, next) => {
    if (!req.user) return next(new AppError('未登录', 401))
    if (req.user.role && req.user.role.code === 'super_admin') return next()
    if ((req.permissions || []).includes(code)) return next()
    next(new AppError('没有权限执行该操作', 403))
  }
}

module.exports = { authenticate, requirePermission }
