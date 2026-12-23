/**
 * 初始化演示数据：
 *   npm run seed             首次初始化（已有数据则跳过）
 *   npm run seed -- --force  清空并重新初始化
 */
const mongoose = require('mongoose')
const connectDatabase = require('../config/db')
const Role = require('../models/Role')
const User = require('../models/User')
const Department = require('../models/Department')
const Position = require('../models/Position')
const Employee = require('../models/Employee')
const { ALL_PERMISSIONS } = require('../utils/permissions')

const VIEW_PERMISSIONS = ALL_PERMISSIONS.filter((code) => code.endsWith(':view'))

async function seed() {
  await connectDatabase()

  const force = process.argv.includes('--force')
  const userCount = await User.countDocuments()
  if (userCount > 0 && !force) {
    console.log('[seed] 已存在数据，跳过初始化。如需重置请执行: npm run seed -- --force')
    await mongoose.disconnect()
    return
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Role.deleteMany({}),
      Department.deleteMany({}),
      Position.deleteMany({}),
      Employee.deleteMany({})
    ])
    console.log('[seed] 已清空旧数据')
  }

  // ---------- 角色 ----------
  const roles = await Role.create([
    {
      name: '超级管理员',
      code: 'super_admin',
      description: '拥有系统全部权限，可维护角色与系统用户',
      permissions: ALL_PERMISSIONS,
      builtIn: true
    },
    {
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
      ]
    },
    {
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
      ]
    },
    {
      name: '只读访客',
      code: 'viewer',
      description: '仅可查看基础数据',
      permissions: VIEW_PERMISSIONS
    }
  ])

  const roleMap = roles.reduce((map, role) => {
    map[role.code] = role._id
    return map
  }, {})

  // ---------- 部门 ----------
  const gm = await Department.create({
    name: '总经办',
    code: 'GM',
    leader: '王建国',
    phone: '0755-88880001',
    sort: 1,
    description: '负责公司整体经营管理'
  })
  const hr = await Department.create({
    name: '人力资源部',
    code: 'HR',
    parent: gm._id,
    leader: '李婉清',
    phone: '0755-88880002',
    sort: 2,
    description: '负责招聘、培训、绩效与员工关系'
  })
  const finance = await Department.create({
    name: '财务部',
    code: 'FIN',
    parent: gm._id,
    leader: '赵敏',
    phone: '0755-88880003',
    sort: 3,
    description: '负责财务核算与资金管理'
  })
  const tech = await Department.create({
    name: '技术部',
    code: 'TECH',
    parent: gm._id,
    leader: '陈磊',
    phone: '0755-88880004',
    sort: 4,
    description: '负责产品研发与技术架构'
  })
  const frontend = await Department.create({
    name: '前端组',
    code: 'TECH-FE',
    parent: tech._id,
    leader: '周杰',
    phone: '0755-88880005',
    sort: 1,
    description: '负责 Web 与移动端前端研发'
  })
  const backend = await Department.create({
    name: '后端组',
    code: 'TECH-BE',
    parent: tech._id,
    leader: '孙浩',
    phone: '0755-88880006',
    sort: 2,
    description: '负责服务端与基础架构'
  })
  const market = await Department.create({
    name: '市场部',
    code: 'MKT',
    parent: gm._id,
    leader: '郑凯',
    phone: '0755-88880007',
    sort: 5,
    description: '负责品牌推广与市场拓展'
  })

  // ---------- 岗位 ----------
  const positions = await Position.create([
    { name: '总经理', code: 'GM-001', department: gm._id, category: 'management', level: 'M4', headcount: 1, description: '公司整体经营负责人' },
    { name: '行政助理', code: 'GM-002', department: gm._id, category: 'function', level: 'P2', headcount: 1, description: '负责行政事务支持' },
    { name: '人力资源经理', code: 'HR-001', department: hr._id, category: 'management', level: 'M2', headcount: 1, description: '统筹人力资源工作' },
    { name: '招聘专员', code: 'HR-002', department: hr._id, category: 'function', level: 'P2', headcount: 2, description: '负责招聘渠道与面试安排' },
    { name: '财务经理', code: 'FIN-001', department: finance._id, category: 'management', level: 'M2', headcount: 1, description: '负责财务团队管理' },
    { name: '会计', code: 'FIN-002', department: finance._id, category: 'function', level: 'P2', headcount: 1, description: '负责日常账务处理' },
    { name: '产品经理', code: 'TECH-001', department: tech._id, category: 'function', level: 'P3', headcount: 1, description: '负责产品规划与需求管理' },
    { name: '前端工程师', code: 'TECH-002', department: frontend._id, category: 'technology', level: 'P3', headcount: 4, description: '负责前端页面与组件开发' },
    { name: '后端工程师', code: 'TECH-003', department: backend._id, category: 'technology', level: 'P3', headcount: 4, description: '负责服务端接口与数据服务' },
    { name: '测试工程师', code: 'TECH-004', department: tech._id, category: 'technology', level: 'P2', headcount: 2, description: '负责产品质量保障' },
    { name: '市场经理', code: 'MKT-001', department: market._id, category: 'management', level: 'M2', headcount: 1, description: '负责市场团队与推广策略' },
    { name: '市场专员', code: 'MKT-002', department: market._id, category: 'operation', level: 'P2', headcount: 3, description: '负责活动执行与渠道运营' }
  ])

  const positionMap = positions.reduce((map, item) => {
    map[item.code] = item._id
    return map
  }, {})

  // ---------- 员工 ----------
  await Employee.create([
    { empNo: '1001', name: '王建国', gender: 'male', birthDate: '1978-05-12', phone: '13800001001', email: 'wangjianguo@yuntu.com', department: gm._id, position: positionMap['GM-001'], hireDate: '2018-03-12', employmentStatus: 'regular', education: 'master', address: '深圳市南山区科技园' },
    { empNo: '1002', name: '李婉清', gender: 'female', birthDate: '1986-09-03', phone: '13800001002', email: 'liwanqing@yuntu.com', department: hr._id, position: positionMap['HR-001'], hireDate: '2019-06-03', employmentStatus: 'regular', education: 'bachelor', address: '深圳市福田区' },
    { empNo: '1003', name: '陈思远', gender: 'male', birthDate: '1996-02-18', phone: '13800001003', email: 'chensiyuan@yuntu.com', department: hr._id, position: positionMap['HR-002'], hireDate: '2023-09-18', employmentStatus: 'regular', education: 'bachelor', address: '深圳市龙岗区' },
    { empNo: '1004', name: '赵敏', gender: 'female', birthDate: '1985-11-21', phone: '13800001004', email: 'zhaomin@yuntu.com', department: finance._id, position: positionMap['FIN-001'], hireDate: '2019-01-21', employmentStatus: 'regular', education: 'bachelor', address: '深圳市南山区' },
    { empNo: '1005', name: '周雨桐', gender: 'female', birthDate: '1997-04-11', phone: '13800001005', email: 'zhouyutong@yuntu.com', department: finance._id, position: positionMap['FIN-002'], hireDate: '2022-04-11', employmentStatus: 'regular', education: 'college', address: '深圳市宝安区' },
    { empNo: '1006', name: '陈磊', gender: 'male', birthDate: '1983-07-09', phone: '13800001006', email: 'chenlei@yuntu.com', department: tech._id, position: positionMap['TECH-001'], hireDate: '2018-07-09', employmentStatus: 'regular', education: 'master', address: '深圳市南山区科技园' },
    { empNo: '1007', name: '孙浩', gender: 'male', birthDate: '1990-08-17', phone: '13800001007', email: 'sunhao@yuntu.com', department: backend._id, position: positionMap['TECH-003'], hireDate: '2020-08-17', employmentStatus: 'regular', education: 'bachelor', address: '深圳市南山区' },
    { empNo: '1008', name: '周杰', gender: 'male', birthDate: '1992-02-22', phone: '13800001008', email: 'zhoujie@yuntu.com', department: frontend._id, position: positionMap['TECH-002'], hireDate: '2021-02-22', employmentStatus: 'regular', education: 'bachelor', address: '深圳市龙华区' },
    { empNo: '1009', name: '林可欣', gender: 'female', birthDate: '1999-07-01', phone: '13800001009', email: 'linkexin@yuntu.com', department: frontend._id, position: positionMap['TECH-002'], hireDate: '2024-07-01', employmentStatus: 'probation', education: 'bachelor', address: '深圳市南山区' },
    { empNo: '1010', name: '张伟男', gender: 'male', birthDate: '1995-03-15', phone: '13800001010', email: 'zhangweinan@yuntu.com', department: backend._id, position: positionMap['TECH-003'], hireDate: '2023-03-15', employmentStatus: 'regular', education: 'bachelor', address: '深圳市宝安区' },
    { empNo: '1011', name: '吴梦洁', gender: 'female', birthDate: '1996-11-07', phone: '13800001011', email: 'wumengjie@yuntu.com', department: tech._id, position: positionMap['TECH-004'], hireDate: '2022-11-07', employmentStatus: 'regular', education: 'college', address: '深圳市龙岗区' },
    { empNo: '1012', name: '郑凯', gender: 'male', birthDate: '1988-05-25', phone: '13800001012', email: 'zhengkai@yuntu.com', department: market._id, position: positionMap['MKT-001'], hireDate: '2020-05-25', employmentStatus: 'regular', education: 'bachelor', address: '深圳市福田区' },
    { empNo: '1013', name: '刘洋', gender: 'male', birthDate: '1997-10-09', phone: '13800001013', email: 'liuyang@yuntu.com', department: market._id, position: positionMap['MKT-002'], hireDate: '2023-10-09', employmentStatus: 'regular', education: 'bachelor', address: '深圳市罗湖区' },
    { empNo: '1014', name: '许静怡', gender: 'female', birthDate: '2000-08-19', phone: '13800001014', email: 'xujingyi@yuntu.com', department: market._id, position: positionMap['MKT-002'], hireDate: '2024-08-19', employmentStatus: 'probation', education: 'bachelor', address: '深圳市龙华区' },
    { empNo: '1015', name: '何俊杰', gender: 'male', birthDate: '1994-12-01', phone: '13800001015', email: 'hejunjie@yuntu.com', department: tech._id, position: positionMap['TECH-004'], hireDate: '2021-12-01', employmentStatus: 'resigned', education: 'bachelor', address: '深圳市南山区' },
    { empNo: '1016', name: '马晓雯', gender: 'female', birthDate: '1998-06-24', phone: '13800001016', email: 'maxiaowen@yuntu.com', department: hr._id, position: positionMap['HR-002'], hireDate: '2024-06-24', employmentStatus: 'probation', education: 'bachelor', address: '深圳市南山区' },
    { empNo: '1017', name: '高子豪', gender: 'male', birthDate: '1993-09-13', phone: '13800001017', email: 'gaozihao@yuntu.com', department: backend._id, position: positionMap['TECH-003'], hireDate: '2022-09-13', employmentStatus: 'regular', education: 'master', address: '深圳市南山区' },
    { empNo: '1018', name: '罗嘉怡', gender: 'female', birthDate: '1999-01-30', phone: '13800001018', email: 'luojiayi@yuntu.com', department: gm._id, position: positionMap['GM-002'], hireDate: '2023-05-08', employmentStatus: 'regular', education: 'bachelor', address: '深圳市福田区' }
  ])

  // ---------- 系统用户 ----------
  await User.create([
    { username: 'admin', password: 'Admin@123', name: '王建国', email: 'admin@yuntu.com', phone: '13800001001', role: roleMap.super_admin },
    { username: 'hr', password: 'HR@123456', name: '李婉清', email: 'hr@yuntu.com', phone: '13800001002', role: roleMap.hr_manager },
    { username: 'viewer', password: 'Viewer@123', name: '只读访客', email: 'viewer@yuntu.com', phone: '13800001000', role: roleMap.viewer }
  ])

  console.log('[seed] 初始化完成')
  console.log('[seed] 演示账号：')
  console.log('  超级管理员  admin  / Admin@123')
  console.log('  HR 主管     hr     / HR@123456')
  console.log('  只读访客    viewer / Viewer@123')

  await mongoose.disconnect()
}

seed().catch(async (err) => {
  console.error('[seed] 初始化失败:', err)
  await mongoose.disconnect()
  process.exit(1)
})
