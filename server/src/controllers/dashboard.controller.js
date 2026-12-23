const Employee = require('../models/Employee')
const Department = require('../models/Department')
const Position = require('../models/Position')
const Role = require('../models/Role')
const { asyncHandler, success } = require('../utils/response')

const summary = asyncHandler(async (req, res) => {
  const [total, probation, regular, resigned, departmentCount, positionCount, roleCount, departments] =
    await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ employmentStatus: 'probation' }),
      Employee.countDocuments({ employmentStatus: 'regular' }),
      Employee.countDocuments({ employmentStatus: 'resigned' }),
      Department.countDocuments({ status: 'active' }),
      Position.countDocuments({ status: 'active' }),
      Role.countDocuments(),
      Department.find({ status: 'active' }, 'name').sort({ sort: 1, createdAt: 1 })
    ])

  const [deptAgg, genderAgg, recentEmployees] = await Promise.all([
    Employee.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]),
    Employee.aggregate([{ $group: { _id: '$gender', count: { $sum: 1 } } }]),
    Employee.find()
      .populate('department', 'name')
      .populate('position', 'name')
      .sort({ createdAt: -1 })
      .limit(6)
  ])

  const deptCountMap = deptAgg.reduce((map, row) => {
    if (row._id) map[String(row._id)] = row.count
    return map
  }, {})

  const departmentDistribution = departments
    .map((dept) => ({
      id: String(dept._id),
      name: dept.name,
      count: deptCountMap[String(dept._id)] || 0
    }))
    .sort((a, b) => b.count - a.count)

  const genderDistribution = { male: 0, female: 0 }
  genderAgg.forEach((row) => {
    if (row._id === 'male' || row._id === 'female') genderDistribution[row._id] = row.count
  })

  success(res, {
    employee: { total, probation, regular, resigned },
    departmentCount,
    positionCount,
    roleCount,
    departmentDistribution,
    genderDistribution,
    recentEmployees
  })
})

module.exports = { summary }
