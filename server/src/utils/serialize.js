const { ALL_PERMISSIONS } = require('./permissions')

function getRolePermissions(role) {
  if (!role) return []
  if (role.code === 'super_admin') return ALL_PERMISSIONS
  return role.permissions || []
}

function serializeRole(role) {
  if (!role) return null
  return {
    id: String(role._id),
    name: role.name,
    code: role.code,
    permissions: getRolePermissions(role)
  }
}

function serializeUser(user) {
  return {
    id: String(user._id),
    username: user.username,
    name: user.name,
    email: user.email,
    phone: user.phone,
    status: user.status,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    role: serializeRole(user.role),
    permissions: getRolePermissions(user.role)
  }
}

module.exports = { serializeUser, serializeRole, getRolePermissions }
