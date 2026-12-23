/**
 * 系统权限点定义，前后端共用同一套编码
 * 权限管理页面通过接口读取该目录来渲染权限树
 */
const PERMISSION_GROUPS = [
  {
    key: 'dashboard',
    label: '工作台',
    children: [{ code: 'dashboard:view', label: '查看工作台' }]
  },
  {
    key: 'employee',
    label: '员工管理',
    children: [
      { code: 'employee:view', label: '查看员工' },
      { code: 'employee:create', label: '新增员工' },
      { code: 'employee:update', label: '编辑员工' },
      { code: 'employee:delete', label: '删除员工' }
    ]
  },
  {
    key: 'department',
    label: '部门管理',
    children: [
      { code: 'department:view', label: '查看部门' },
      { code: 'department:create', label: '新增部门' },
      { code: 'department:update', label: '编辑部门' },
      { code: 'department:delete', label: '删除部门' }
    ]
  },
  {
    key: 'position',
    label: '岗位管理',
    children: [
      { code: 'position:view', label: '查看岗位' },
      { code: 'position:create', label: '新增岗位' },
      { code: 'position:update', label: '编辑岗位' },
      { code: 'position:delete', label: '删除岗位' }
    ]
  },
  {
    key: 'system',
    label: '权限管理',
    children: [
      { code: 'role:view', label: '查看角色' },
      { code: 'role:create', label: '新增角色' },
      { code: 'role:update', label: '编辑角色' },
      { code: 'role:delete', label: '删除角色' },
      { code: 'user:view', label: '查看系统用户' },
      { code: 'user:create', label: '新增系统用户' },
      { code: 'user:update', label: '编辑系统用户' },
      { code: 'user:delete', label: '删除系统用户' }
    ]
  }
]

const ALL_PERMISSIONS = PERMISSION_GROUPS.reduce(
  (list, group) => list.concat(group.children.map((item) => item.code)),
  []
)

module.exports = { PERMISSION_GROUPS, ALL_PERMISSIONS }
