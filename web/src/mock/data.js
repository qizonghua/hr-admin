import { ALL_PERMISSIONS } from './permissions'

const DB_KEY = 'hr_mock_db_v1'

const VIEW_PERMISSIONS = ALL_PERMISSIONS.filter((code) => code.endsWith(':view'))

const isoDay = (index) => new Date(Date.UTC(2024, 0, index + 1, 8, 0, 0)).toISOString()

function createSeed() {
  const now = new Date().toISOString()

  const roles = [
    {
      _id: 'r1',
      name: '超级管理员',
      code: 'super_admin',
      description: '拥有系统全部权限，可维护角色与系统用户',
      permissions: [...ALL_PERMISSIONS],
      builtIn: true,
      createdAt: now
    },
    {
      _id: 'r2',
      name: 'HR 主管',
      code: 'hr_manager',
      description: '负责员工、部门、岗位的日常维护',
      permissions: [
        'dashboard:view',
        'employee:view',
        'employee:create',
        'employee:update',
        'department:view',
        'department:create',
        'department:update',
        'position:view',
        'position:create',
        'position:update',
        'role:view',
        'user:view'
      ],
      builtIn: false,
      createdAt: now
    },
    {
      _id: 'r3',
      name: 'HR 专员',
      code: 'hr_specialist',
      description: '可维护员工信息，查看部门与岗位',
      permissions: [
        'dashboard:view',
        'employee:view',
        'employee:create',
        'employee:update',
        'department:view',
        'position:view'
      ],
      builtIn: false,
      createdAt: now
    },
    {
      _id: 'r4',
      name: '只读访客',
      code: 'viewer',
      description: '仅可查看基础数据',
      permissions: [...VIEW_PERMISSIONS],
      builtIn: false,
      createdAt: now
    }
  ]

  const departments = [
    { _id: 'd1', name: '总经办', code: 'GM', parent: null, leader: '王建国', phone: '0755-88880001', sort: 1, status: 'active', description: '负责公司整体经营管理', createdAt: now },
    { _id: 'd2', name: '人力资源部', code: 'HR', parent: 'd1', leader: '李婉清', phone: '0755-88880002', sort: 2, status: 'active', description: '负责招聘、培训、绩效与员工关系', createdAt: now },
    { _id: 'd3', name: '财务部', code: 'FIN', parent: 'd1', leader: '赵敏', phone: '0755-88880003', sort: 3, status: 'active', description: '负责财务核算与资金管理', createdAt: now },
    { _id: 'd4', name: '技术部', code: 'TECH', parent: 'd1', leader: '陈磊', phone: '0755-88880004', sort: 4, status: 'active', description: '负责产品研发与技术架构', createdAt: now },
    { _id: 'd5', name: '前端组', code: 'TECH-FE', parent: 'd4', leader: '周杰', phone: '0755-88880005', sort: 1, status: 'active', description: '负责 Web 与移动端前端研发', createdAt: now },
    { _id: 'd6', name: '后端组', code: 'TECH-BE', parent: 'd4', leader: '孙浩', phone: '0755-88880006', sort: 2, status: 'active', description: '负责服务端与基础架构', createdAt: now },
    { _id: 'd7', name: '市场部', code: 'MKT', parent: 'd1', leader: '郑凯', phone: '0755-88880007', sort: 5, status: 'active', description: '负责品牌推广与市场拓展', createdAt: now }
  ]

  const positions = [
    { _id: 'p1', name: '总经理', code: 'GM-001', department: 'd1', category: 'management', level: 'M4', headcount: 1, status: 'active', description: '公司整体经营负责人', createdAt: now },
    { _id: 'p2', name: '行政助理', code: 'GM-002', department: 'd1', category: 'function', level: 'P2', headcount: 1, status: 'active', description: '负责行政事务支持', createdAt: now },
    { _id: 'p3', name: '人力资源经理', code: 'HR-001', department: 'd2', category: 'management', level: 'M2', headcount: 1, status: 'active', description: '统筹人力资源工作', createdAt: now },
    { _id: 'p4', name: '招聘专员', code: 'HR-002', department: 'd2', category: 'function', level: 'P2', headcount: 2, status: 'active', description: '负责招聘渠道与面试安排', createdAt: now },
    { _id: 'p5', name: '财务经理', code: 'FIN-001', department: 'd3', category: 'management', level: 'M2', headcount: 1, status: 'active', description: '负责财务团队管理', createdAt: now },
    { _id: 'p6', name: '会计', code: 'FIN-002', department: 'd3', category: 'function', level: 'P2', headcount: 1, status: 'active', description: '负责日常账务处理', createdAt: now },
    { _id: 'p7', name: '产品经理', code: 'TECH-001', department: 'd4', category: 'function', level: 'P3', headcount: 1, status: 'active', description: '负责产品规划与需求管理', createdAt: now },
    { _id: 'p8', name: '前端工程师', code: 'TECH-002', department: 'd5', category: 'technology', level: 'P3', headcount: 4, status: 'active', description: '负责前端页面与组件开发', createdAt: now },
    { _id: 'p9', name: '后端工程师', code: 'TECH-003', department: 'd6', category: 'technology', level: 'P3', headcount: 4, status: 'active', description: '负责服务端接口与数据服务', createdAt: now },
    { _id: 'p10', name: '测试工程师', code: 'TECH-004', department: 'd4', category: 'technology', level: 'P2', headcount: 2, status: 'active', description: '负责产品质量保障', createdAt: now },
    { _id: 'p11', name: '市场经理', code: 'MKT-001', department: 'd7', category: 'management', level: 'M2', headcount: 1, status: 'active', description: '负责市场团队与推广策略', createdAt: now },
    { _id: 'p12', name: '市场专员', code: 'MKT-002', department: 'd7', category: 'operation', level: 'P2', headcount: 3, status: 'active', description: '负责活动执行与渠道运营', createdAt: now }
  ]

  const employeeRows = [
    ['1001', '王建国', 'male', '1978-05-12', '13800001001', 'wangjianguo@yuntu.com', 'd1', 'p1', '2018-03-12', 'regular', 'master', '深圳市南山区科技园'],
    ['1002', '李婉清', 'female', '1986-09-03', '13800001002', 'liwanqing@yuntu.com', 'd2', 'p3', '2019-06-03', 'regular', 'bachelor', '深圳市福田区'],
    ['1003', '陈思远', 'male', '1996-02-18', '13800001003', 'chensiyuan@yuntu.com', 'd2', 'p4', '2023-09-18', 'regular', 'bachelor', '深圳市龙岗区'],
    ['1004', '赵敏', 'female', '1985-11-21', '13800001004', 'zhaomin@yuntu.com', 'd3', 'p5', '2019-01-21', 'regular', 'bachelor', '深圳市南山区'],
    ['1005', '周雨桐', 'female', '1997-04-11', '13800001005', 'zhouyutong@yuntu.com', 'd3', 'p6', '2022-04-11', 'regular', 'college', '深圳市宝安区'],
    ['1006', '陈磊', 'male', '1983-07-09', '13800001006', 'chenlei@yuntu.com', 'd4', 'p7', '2018-07-09', 'regular', 'master', '深圳市南山区科技园'],
    ['1007', '孙浩', 'male', '1990-08-17', '13800001007', 'sunhao@yuntu.com', 'd6', 'p9', '2020-08-17', 'regular', 'bachelor', '深圳市南山区'],
    ['1008', '周杰', 'male', '1992-02-22', '13800001008', 'zhoujie@yuntu.com', 'd5', 'p8', '2021-02-22', 'regular', 'bachelor', '深圳市龙华区'],
    ['1009', '林可欣', 'female', '1999-07-01', '13800001009', 'linkexin@yuntu.com', 'd5', 'p8', '2024-07-01', 'probation', 'bachelor', '深圳市南山区'],
    ['1010', '张伟男', 'male', '1995-03-15', '13800001010', 'zhangweinan@yuntu.com', 'd6', 'p9', '2023-03-15', 'regular', 'bachelor', '深圳市宝安区'],
    ['1011', '吴梦洁', 'female', '1996-11-07', '13800001011', 'wumengjie@yuntu.com', 'd4', 'p10', '2022-11-07', 'regular', 'college', '深圳市龙岗区'],
    ['1012', '郑凯', 'male', '1988-05-25', '13800001012', 'zhengkai@yuntu.com', 'd7', 'p11', '2020-05-25', 'regular', 'bachelor', '深圳市福田区'],
    ['1013', '刘洋', 'male', '1997-10-09', '13800001013', 'liuyang@yuntu.com', 'd7', 'p12', '2023-10-09', 'regular', 'bachelor', '深圳市罗湖区'],
    ['1014', '许静怡', 'female', '2000-08-19', '13800001014', 'xujingyi@yuntu.com', 'd7', 'p12', '2024-08-19', 'probation', 'bachelor', '深圳市龙华区'],
    ['1015', '何俊杰', 'male', '1994-12-01', '13800001015', 'hejunjie@yuntu.com', 'd4', 'p10', '2021-12-01', 'resigned', 'bachelor', '深圳市南山区'],
    ['1016', '马晓雯', 'female', '1998-06-24', '13800001016', 'maxiaowen@yuntu.com', 'd2', 'p4', '2024-06-24', 'probation', 'bachelor', '深圳市南山区'],
    ['1017', '高子豪', 'male', '1993-09-13', '13800001017', 'gaozihao@yuntu.com', 'd6', 'p9', '2022-09-13', 'regular', 'master', '深圳市南山区'],
    ['1018', '罗嘉怡', 'female', '1999-01-30', '13800001018', 'luojiayi@yuntu.com', 'd1', 'p2', '2023-05-08', 'regular', 'bachelor', '深圳市福田区']
  ]

  const employees = employeeRows.map((row, index) => ({
    _id: `e${index + 1}`,
    empNo: row[0],
    name: row[1],
    gender: row[2],
    birthDate: row[3],
    idCard: '',
    phone: row[4],
    email: row[5],
    department: row[6],
    position: row[7],
    hireDate: row[8],
    employmentStatus: row[9],
    education: row[10],
    address: row[11],
    emergencyContact: { name: '', phone: '' },
    remark: '',
    createdAt: isoDay(index)
  }))

  const users = [
    { _id: 'u1', username: 'admin', password: 'Admin@123', name: '王建国', email: 'admin@yuntu.com', phone: '13800001001', roleId: 'r1', status: 'active', lastLoginAt: null, createdAt: now },
    { _id: 'u2', username: 'hr', password: 'HR@123456', name: '李婉清', email: 'hr@yuntu.com', phone: '13800001002', roleId: 'r2', status: 'active', lastLoginAt: null, createdAt: now },
    { _id: 'u3', username: 'viewer', password: 'Viewer@123', name: '只读访客', email: 'viewer@yuntu.com', phone: '13800001000', roleId: 'r4', status: 'active', lastLoginAt: null, createdAt: now }
  ]

  return { roles, departments, positions, employees, users }
}

let dbInstance = null

export function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch (err) {
    // 缓存损坏时重新初始化
  }
  const seed = createSeed()
  saveDb(seed)
  return seed
}

export function getDb() {
  if (!dbInstance) dbInstance = loadDb()
  return dbInstance
}

export function saveDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

export function resetDb() {
  dbInstance = null
  localStorage.removeItem(DB_KEY)
}

export { DB_KEY }
