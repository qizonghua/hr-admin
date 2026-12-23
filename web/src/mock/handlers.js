import { getDb, saveDb } from './data'
import { PERMISSION_GROUPS, ALL_PERMISSIONS } from './permissions'

const db = getDb()

const ok = (data, message = '操作成功') => [200, { code: 0, message, data }]
const fail = (status, message) => [status, { code: status, message, data: null }]
const uid = (prefix) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const nowIso = () => new Date().toISOString()

function parseBody(config) {
  try {
    return JSON.parse(config.data || '{}')
  } catch (err) {
    return {}
  }
}

function parsePage(config) {
  const params = config.params || {}
  const page = Math.max(parseInt(params.page, 10) || 1, 1)
  const pageSize = Math.min(Math.max(parseInt(params.pageSize, 10) || 10, 1), 100)
  return { params, page, pageSize }
}

function keywordMatch(keyword, fields) {
  const kw = String(keyword || '').trim().toLowerCase()
  if (!kw) return true
  return fields.some((v) => String(v || '').toLowerCase().includes(kw))
}

function roleOf(user) {
  return db.roles.find((r) => r._id === user.roleId) || null
}

function permissionsOf(role) {
  if (!role) return []
  return role.code === 'super_admin' ? ALL_PERMISSIONS : role.permissions || []
}

function serializeRole(role) {
  if (!role) return null
  return {
    id: role._id,
    name: role.name,
    code: role.code,
    permissions: permissionsOf(role)
  }
}

function serializeUser(user) {
  const role = roleOf(user)
  return {
    id: user._id,
    username: user.username,
    name: user.name,
    email: user.email,
    phone: user.phone,
    status: user.status,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    role: serializeRole(role),
    permissions: permissionsOf(role)
  }
}

function authUser(config) {
  const headers = config.headers || {}
  let header = headers.Authorization || headers.authorization || ''
  if (!header && typeof headers.get === 'function') {
    header = headers.get('Authorization') || ''
  }
  const token = String(header).replace(/^Bearer\s+/i, '')
  if (!token.startsWith('mock-token-')) return null
  const id = token.slice('mock-token-'.length)
  return db.users.find((u) => u._id === id) || null
}

function hasPermission(user, code) {
  const role = roleOf(user)
  if (!role) return false
  if (role.code === 'super_admin') return true
  return permissionsOf(role).includes(code)
}

function checkAuth(config, permission) {
  const user = authUser(config)
  if (!user) return { error: fail(401, '登录状态已失效，请重新登录') }
  if (user.status !== 'active') return { error: fail(403, '账号已被禁用，请联系管理员') }
  if (permission && !hasPermission(user, permission)) {
    return { error: fail(403, '没有权限执行该操作') }
  }
  return { user }
}

function deptView(id) {
  const dept = db.departments.find((d) => d._id === id)
  return dept ? { _id: dept._id, name: dept.name } : null
}

function posView(id) {
  const pos = db.positions.find((p) => p._id === id)
  return pos ? { _id: pos._id, name: pos.name } : null
}

function employeeView(employee) {
  return {
    ...employee,
    department: deptView(employee.department),
    position: posView(employee.position)
  }
}

function positionView(position) {
  return { ...position, department: deptView(position.department) }
}

function buildDeptTree() {
  const nodes = db.departments.map((dept) => ({
    ...dept,
    employeeCount: db.employees.filter((e) => e.department === dept._id).length,
    children: []
  }))
  const map = new Map(nodes.map((node) => [node._id, node]))
  const roots = []
  nodes.forEach((node) => {
    if (node.parent && map.has(node.parent)) {
      map.get(node.parent).children.push(node)
    } else {
      roots.push(node)
    }
  })
  const sortNodes = (list) => {
    list.sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'zh-CN'))
    list.forEach((node) => sortNodes(node.children))
  }
  sortNodes(roots)
  return roots
}

const EMPLOYEE_FIELDS = [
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

function pickFields(body, fields) {
  const data = {}
  fields.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field]
  })
  return data
}

export function registerMock(mock) {
  // ---------- 认证 ----------
  mock.onGet('/auth/public-key').reply(() => ok({ publicKey: 'mock-public-key' }))

  mock.onPost('/auth/login').reply((config) => {
    const { username, password } = parseBody(config)
    const user = db.users.find((u) => u.username === String(username || '').trim())
    if (!user || user.password !== password) return fail(401, '用户名或密码错误')
    if (user.status !== 'active') return fail(403, '账号已被禁用，请联系管理员')
    user.lastLoginAt = nowIso()
    saveDb(db)
    return ok({ token: `mock-token-${user._id}`, tokenType: 'Bearer', user: serializeUser(user) }, '登录成功')
  })

  mock.onGet('/auth/profile').reply((config) => {
    const { user, error } = checkAuth(config)
    if (error) return error
    return ok({ user: serializeUser(user) })
  })

  mock.onPut('/auth/password').reply((config) => {
    const { user, error } = checkAuth(config)
    if (error) return error
    const { oldPassword, newPassword } = parseBody(config)
    if (user.password !== oldPassword) return fail(400, '原密码不正确')
    if (!newPassword || newPassword.length < 6) return fail(400, '新密码长度不能少于 6 位')
    user.password = newPassword
    saveDb(db)
    return ok(null, '密码修改成功，请重新登录')
  })

  mock.onPost('/auth/logout').reply(() => ok(null, '已退出登录'))

  // ---------- 员工 ----------
  mock.onGet('/employees').reply((config) => {
    const { user, error } = checkAuth(config, 'employee:view')
    if (error) return error
    const { params, page, pageSize } = parsePage(config)
    let list = db.employees.filter((e) => {
      if (!keywordMatch(params.keyword, [e.name, e.empNo, e.phone, e.email])) return false
      if (params.department && e.department !== params.department) return false
      if (params.employmentStatus && e.employmentStatus !== params.employmentStatus) return false
      return true
    })
    list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    const total = list.length
    const paged = list.slice((page - 1) * pageSize, page * pageSize).map(employeeView)
    return ok({ list: paged, total, page, pageSize })
  })

  mock.onGet('/employees/options').reply((config) => {
    const { error } = checkAuth(config, 'employee:view')
    if (error) return error
    return ok(
      db.employees.map((e) => ({ _id: e._id, name: e.name, empNo: e.empNo, department: e.department }))
    )
  })

  mock.onGet(/\/employees\/(?!options$)[^/]+$/).reply((config) => {
    const { error } = checkAuth(config, 'employee:view')
    if (error) return error
    const id = config.url.split('/').pop()
    const employee = db.employees.find((e) => e._id === id)
    if (!employee) return fail(404, '员工不存在')
    return ok(employeeView(employee))
  })

  mock.onPost('/employees').reply((config) => {
    const { error } = checkAuth(config, 'employee:create')
    if (error) return error
    const data = pickFields(parseBody(config), EMPLOYEE_FIELDS)
    if (!data.empNo || !data.name || !data.phone) return fail(400, '工号、姓名、手机号为必填项')
    if (db.employees.some((e) => e.empNo === data.empNo)) return fail(409, '数据已存在（empNo 重复）')
    if (data.department && !db.departments.some((d) => d._id === data.department)) {
      return fail(400, '所选部门不存在')
    }
    if (data.position && !db.positions.some((p) => p._id === data.position)) {
      return fail(400, '所选岗位不存在')
    }
    const employee = {
      _id: uid('e'),
      empNo: data.empNo,
      name: data.name,
      gender: data.gender || 'male',
      birthDate: data.birthDate || null,
      idCard: data.idCard || '',
      phone: data.phone,
      email: data.email || '',
      department: data.department || null,
      position: data.position || null,
      hireDate: data.hireDate || nowIso().slice(0, 10),
      employmentStatus: data.employmentStatus || 'probation',
      education: data.education || 'bachelor',
      address: data.address || '',
      emergencyContact: data.emergencyContact || { name: '', phone: '' },
      remark: data.remark || '',
      createdAt: nowIso()
    }
    db.employees.unshift(employee)
    saveDb(db)
    return ok(employeeView(employee), '新增员工成功')
  })

  mock.onPut(/\/employees\/[^/]+$/).reply((config) => {
    const { error } = checkAuth(config, 'employee:update')
    if (error) return error
    const id = config.url.split('/').pop()
    const employee = db.employees.find((e) => e._id === id)
    if (!employee) return fail(404, '员工不存在')
    const data = pickFields(parseBody(config), EMPLOYEE_FIELDS)
    if (data.empNo && data.empNo !== employee.empNo && db.employees.some((e) => e.empNo === data.empNo)) {
      return fail(409, '数据已存在（empNo 重复）')
    }
    if (data.department && !db.departments.some((d) => d._id === data.department)) {
      return fail(400, '所选部门不存在')
    }
    if (data.position && !db.positions.some((p) => p._id === data.position)) {
      return fail(400, '所选岗位不存在')
    }
    if (data.department === '' || data.department === null) data.department = null
    if (data.position === '' || data.position === null) data.position = null
    Object.assign(employee, data)
    saveDb(db)
    return ok(employeeView(employee), '更新员工信息成功')
  })

  mock.onDelete(/\/employees\/[^/]+$/).reply((config) => {
    const { error } = checkAuth(config, 'employee:delete')
    if (error) return error
    const id = config.url.split('/').pop()
    const index = db.employees.findIndex((e) => e._id === id)
    if (index < 0) return fail(404, '员工不存在')
    db.employees.splice(index, 1)
    saveDb(db)
    return ok(null, '删除员工成功')
  })

  // ---------- 部门 ----------
  mock.onGet('/departments/tree').reply((config) => {
    const { error } = checkAuth(config, 'department:view')
    if (error) return error
    return ok(buildDeptTree())
  })

  mock.onGet('/departments/options').reply((config) => {
    const { error } = checkAuth(config, 'department:view')
    if (error) return error
    const list = db.departments
      .filter((d) => d.status === 'active')
      .sort((a, b) => a.sort - b.sort || String(a.createdAt).localeCompare(String(b.createdAt)))
    return ok(list)
  })

  mock.onPost('/departments').reply((config) => {
    const { error } = checkAuth(config, 'department:create')
    if (error) return error
    const { name, code, parent, leader, phone, sort, status, description } = parseBody(config)
    if (!name || !code) return fail(400, '部门名称和编码为必填项')
    if (db.departments.some((d) => d.code === code)) return fail(409, '数据已存在（code 重复）')
    if (parent && !db.departments.some((d) => d._id === parent)) return fail(400, '上级部门不存在')
    const department = {
      _id: uid('d'),
      name,
      code,
      parent: parent || null,
      leader: leader || '',
      phone: phone || '',
      sort: Number(sort) || 0,
      status: status || 'active',
      description: description || '',
      createdAt: nowIso()
    }
    db.departments.push(department)
    saveDb(db)
    return ok(department, '新增部门成功')
  })

  mock.onPut(/\/departments\/[^/]+$/).reply((config) => {
    const { error } = checkAuth(config, 'department:update')
    if (error) return error
    const id = config.url.split('/').pop()
    const department = db.departments.find((d) => d._id === id)
    if (!department) return fail(404, '部门不存在')
    const body = parseBody(config)
    const { name, code, parent, leader, phone, sort, status, description } = body

    if (parent) {
      if (String(parent) === String(department._id)) return fail(400, '上级部门不能选择自己')
      const childrenMap = new Map()
      db.departments.forEach((item) => {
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
      if (descendants.has(String(parent))) return fail(400, '不能将部门移动到自己的下级部门')
      if (!db.departments.some((d) => d._id === parent)) return fail(400, '上级部门不存在')
    }
    if (code && code !== department.code && db.departments.some((d) => d.code === code)) {
      return fail(409, '数据已存在（code 重复）')
    }

    Object.assign(department, {
      name: name !== undefined ? name : department.name,
      code: code !== undefined ? code : department.code,
      parent: parent === undefined ? department.parent : parent || null,
      leader: leader !== undefined ? leader : department.leader,
      phone: phone !== undefined ? phone : department.phone,
      sort: sort === undefined ? department.sort : Number(sort) || 0,
      status: status !== undefined ? status : department.status,
      description: description !== undefined ? description : department.description
    })
    saveDb(db)
    return ok(department, '更新部门成功')
  })

  mock.onDelete(/\/departments\/[^/]+$/).reply((config) => {
    const { error } = checkAuth(config, 'department:delete')
    if (error) return error
    const id = config.url.split('/').pop()
    const index = db.departments.findIndex((d) => d._id === id)
    if (index < 0) return fail(404, '部门不存在')
    const department = db.departments[index]
    if (db.departments.some((d) => d.parent === department._id)) return fail(400, '该部门存在下级部门，无法删除')
    if (db.employees.some((e) => e.department === department._id)) return fail(400, '该部门下仍有员工，无法删除')
    if (db.positions.some((p) => p.department === department._id)) return fail(400, '该部门下仍有岗位，无法删除')
    db.departments.splice(index, 1)
    saveDb(db)
    return ok(null, '删除部门成功')
  })

  // ---------- 岗位 ----------
  mock.onGet('/positions').reply((config) => {
    const { error } = checkAuth(config, 'position:view')
    if (error) return error
    const { params, page, pageSize } = parsePage(config)
    let list = db.positions.filter((p) => {
      if (!keywordMatch(params.keyword, [p.name, p.code])) return false
      if (params.department && p.department !== params.department) return false
      if (params.status && p.status !== params.status) return false
      return true
    })
    list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    const total = list.length
    const paged = list.slice((page - 1) * pageSize, page * pageSize).map(positionView)
    return ok({ list: paged, total, page, pageSize })
  })

  mock.onGet('/positions/options').reply((config) => {
    const { error } = checkAuth(config, 'position:view')
    if (error) return error
    const department = (config.params && config.params.department) || ''
    const list = db.positions
      .filter((p) => p.status === 'active' && (!department || p.department === department))
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map((p) => ({ _id: p._id, name: p.name, code: p.code, department: p.department }))
    return ok(list)
  })

  mock.onPost('/positions').reply((config) => {
    const { error } = checkAuth(config, 'position:create')
    if (error) return error
    const { name, code, department, category, level, headcount, status, description } = parseBody(config)
    if (!name || !code) return fail(400, '岗位名称和编码为必填项')
    if (db.positions.some((p) => p.code === code)) return fail(409, '数据已存在（code 重复）')
    if (department && !db.departments.some((d) => d._id === department)) {
      return fail(400, '所选部门不存在')
    }
    const position = {
      _id: uid('p'),
      name,
      code,
      department: department || null,
      category: category || 'function',
      level: level || 'P1',
      headcount: Number(headcount) || 1,
      status: status || 'active',
      description: description || '',
      createdAt: nowIso()
    }
    db.positions.push(position)
    saveDb(db)
    return ok(position, '新增岗位成功')
  })

  mock.onPut(/\/positions\/[^/]+$/).reply((config) => {
    const { error } = checkAuth(config, 'position:update')
    if (error) return error
    const id = config.url.split('/').pop()
    const position = db.positions.find((p) => p._id === id)
    if (!position) return fail(404, '岗位不存在')
    const { name, code, department, category, level, headcount, status, description } = parseBody(config)
    if (code && code !== position.code && db.positions.some((p) => p.code === code)) {
      return fail(409, '数据已存在（code 重复）')
    }
    if (department && !db.departments.some((d) => d._id === department)) {
      return fail(400, '所选部门不存在')
    }
    Object.assign(position, {
      name: name !== undefined ? name : position.name,
      code: code !== undefined ? code : position.code,
      department: department === undefined ? position.department : department || null,
      category: category !== undefined ? category : position.category,
      level: level !== undefined ? level : position.level,
      headcount: headcount === undefined ? position.headcount : Number(headcount) || 1,
      status: status !== undefined ? status : position.status,
      description: description !== undefined ? description : position.description
    })
    saveDb(db)
    return ok(position, '更新岗位成功')
  })

  mock.onDelete(/\/positions\/[^/]+$/).reply((config) => {
    const { error } = checkAuth(config, 'position:delete')
    if (error) return error
    const id = config.url.split('/').pop()
    const index = db.positions.findIndex((p) => p._id === id)
    if (index < 0) return fail(404, '岗位不存在')
    if (db.employees.some((e) => e.position === id)) return fail(400, '该岗位下仍有员工，无法删除')
    db.positions.splice(index, 1)
    saveDb(db)
    return ok(null, '删除岗位成功')
  })

  // ---------- 角色 ----------
  mock.onGet('/roles/permissions').reply((config) => {
    const { error } = checkAuth(config, 'role:view')
    if (error) return error
    return ok(PERMISSION_GROUPS)
  })

  mock.onGet('/roles').reply((config) => {
    const { error } = checkAuth(config, 'role:view')
    if (error) return error
    const list = db.roles
      .map((role) => ({
        ...role,
        userCount: db.users.filter((u) => u.roleId === role._id).length
      }))
      .sort((a, b) => Number(b.builtIn) - Number(a.builtIn) || String(a.createdAt).localeCompare(String(b.createdAt)))
    return ok(list)
  })

  mock.onPost('/roles').reply((config) => {
    const { error } = checkAuth(config, 'role:create')
    if (error) return error
    const { name, code, description, permissions } = parseBody(config)
    if (!name || !code) return fail(400, '角色名称和编码为必填项')
    if (db.roles.some((r) => r.code === code)) return fail(409, '数据已存在（code 重复）')
    const role = {
      _id: uid('r'),
      name,
      code,
      description: description || '',
      permissions: Array.isArray(permissions)
        ? permissions.filter((item) => ALL_PERMISSIONS.includes(item))
        : [],
      builtIn: false,
      createdAt: nowIso()
    }
    db.roles.push(role)
    saveDb(db)
    return ok(role, '新增角色成功')
  })

  mock.onPut(/\/roles\/[^/]+$/).reply((config) => {
    const { error } = checkAuth(config, 'role:update')
    if (error) return error
    const id = config.url.split('/').pop()
    const role = db.roles.find((r) => r._id === id)
    if (!role) return fail(404, '角色不存在')
    const { name, code, description, permissions } = parseBody(config)
    if (role.builtIn && code && code !== role.code) return fail(400, '内置角色的编码不允许修改')
    if (code && code !== role.code && db.roles.some((r) => r.code === code)) {
      return fail(409, '数据已存在（code 重复）')
    }
    role.name = name !== undefined ? name : role.name
    role.code = code !== undefined ? code : role.code
    role.description = description !== undefined ? description : role.description
    if (Array.isArray(permissions)) {
      role.permissions = permissions.filter((item) => ALL_PERMISSIONS.includes(item))
    }
    saveDb(db)
    return ok(role, '更新角色成功')
  })

  mock.onDelete(/\/roles\/[^/]+$/).reply((config) => {
    const { error } = checkAuth(config, 'role:delete')
    if (error) return error
    const id = config.url.split('/').pop()
    const index = db.roles.findIndex((r) => r._id === id)
    if (index < 0) return fail(404, '角色不存在')
    const role = db.roles[index]
    if (role.builtIn) return fail(400, '内置角色不允许删除')
    if (db.users.some((u) => u.roleId === role._id)) return fail(400, '该角色下仍有系统用户，无法删除')
    db.roles.splice(index, 1)
    saveDb(db)
    return ok(null, '删除角色成功')
  })

  // ---------- 系统用户 ----------
  mock.onGet('/users').reply((config) => {
    const { error } = checkAuth(config, 'user:view')
    if (error) return error
    const { params, page, pageSize } = parsePage(config)
    let list = db.users.filter((u) => {
      if (!keywordMatch(params.keyword, [u.username, u.name, u.phone])) return false
      if (params.role && u.roleId !== params.role) return false
      if (params.status && u.status !== params.status) return false
      return true
    })
    list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    const total = list.length
    const paged = list.slice((page - 1) * pageSize, page * pageSize).map(serializeUser)
    return ok({ list: paged, total, page, pageSize })
  })

  mock.onPost('/users').reply((config) => {
    const { error } = checkAuth(config, 'user:create')
    if (error) return error
    const { username, password, name, email, phone, role, status } = parseBody(config)
    if (!username || !password || !name || !role) return fail(400, '用户名、密码、姓名、角色为必填项')
    if (password.length < 6) return fail(400, '密码长度不能少于 6 位')
    const trimmedUsername = String(username).trim()
    if (db.users.some((u) => u.username === trimmedUsername)) return fail(409, '数据已存在（username 重复）')
    if (!db.roles.some((r) => r._id === role)) return fail(400, '所选角色不存在')
    const user = {
      _id: uid('u'),
      username: trimmedUsername,
      password,
      name,
      email: email || '',
      phone: phone || '',
      roleId: role,
      status: status || 'active',
      lastLoginAt: null,
      createdAt: nowIso()
    }
    db.users.push(user)
    saveDb(db)
    return ok(serializeUser(user), '新增系统用户成功')
  })

  mock.onPut(/\/users\/[^/]+\/reset-password$/).reply((config) => {
    const { error } = checkAuth(config, 'user:update')
    if (error) return error
    const segments = config.url.split('/')
    const id = segments[segments.length - 2]
    const user = db.users.find((u) => u._id === id)
    if (!user) return fail(404, '用户不存在')
    const { password } = parseBody(config)
    if (!password || password.length < 6) return fail(400, '密码长度不能少于 6 位')
    user.password = password
    saveDb(db)
    return ok(null, '重置密码成功')
  })

  mock.onPut(/\/users\/[^/]+$/).reply((config) => {
    const { user: currentUser, error } = checkAuth(config, 'user:update')
    if (error) return error
    const id = config.url.split('/').pop()
    const user = db.users.find((u) => u._id === id)
    if (!user) return fail(404, '用户不存在')
    const { name, email, phone, role, status } = parseBody(config)
    if (String(user._id) === String(currentUser._id) && status === 'disabled') {
      return fail(400, '不能禁用当前登录账号')
    }
    if (role && !db.roles.some((r) => r._id === role)) return fail(400, '所选角色不存在')
    user.name = name !== undefined ? name : user.name
    user.email = email !== undefined ? email : user.email
    user.phone = phone !== undefined ? phone : user.phone
    user.roleId = role || user.roleId
    user.status = status || user.status
    saveDb(db)
    return ok(serializeUser(user), '更新系统用户成功')
  })

  mock.onDelete(/\/users\/[^/]+$/).reply((config) => {
    const { user: currentUser, error } = checkAuth(config, 'user:delete')
    if (error) return error
    const id = config.url.split('/').pop()
    const index = db.users.findIndex((u) => u._id === id)
    if (index < 0) return fail(404, '用户不存在')
    const user = db.users[index]
    if (String(user._id) === String(currentUser._id)) return fail(400, '不能删除当前登录账号')
    if (user.username === 'admin') return fail(400, '系统内置管理员账号不允许删除')
    db.users.splice(index, 1)
    saveDb(db)
    return ok(null, '删除系统用户成功')
  })

  // ---------- 工作台 ----------
  mock.onGet('/dashboard/summary').reply((config) => {
    const { error } = checkAuth(config)
    if (error) return error
    const employees = db.employees
    const activeDepts = db.departments.filter((d) => d.status === 'active')
    const activePositions = db.positions.filter((p) => p.status === 'active')
    const genderDistribution = { male: 0, female: 0 }
    employees.forEach((e) => {
      if (e.gender in genderDistribution) genderDistribution[e.gender] += 1
    })
    return ok({
      employee: {
        total: employees.length,
        probation: employees.filter((e) => e.employmentStatus === 'probation').length,
        regular: employees.filter((e) => e.employmentStatus === 'regular').length,
        resigned: employees.filter((e) => e.employmentStatus === 'resigned').length
      },
      departmentCount: activeDepts.length,
      positionCount: activePositions.length,
      roleCount: db.roles.length,
      departmentDistribution: activeDepts
        .map((d) => ({
          id: d._id,
          name: d.name,
          count: employees.filter((e) => e.department === d._id).length
        }))
        .sort((a, b) => b.count - a.count),
      genderDistribution,
      recentEmployees: [...employees]
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
        .slice(0, 6)
        .map(employeeView)
    })
  })
}
