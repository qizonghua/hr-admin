const mongoose = require('mongoose')

const employeeSchema = new mongoose.Schema(
  {
    empNo: { type: String, required: [true, '工号不能为空'], unique: true, trim: true },
    name: { type: String, required: [true, '姓名不能为空'], trim: true },
    gender: { type: String, enum: ['male', 'female'], default: 'male' },
    birthDate: { type: Date, default: null },
    idCard: { type: String, default: '', trim: true },
    phone: { type: String, required: [true, '手机号不能为空'], trim: true },
    email: { type: String, default: '', trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
    position: { type: mongoose.Schema.Types.ObjectId, ref: 'Position', default: null },
    hireDate: { type: Date, default: Date.now },
    employmentStatus: {
      type: String,
      enum: ['probation', 'regular', 'resigned'],
      default: 'probation'
    },
    education: {
      type: String,
      enum: ['high_school', 'college', 'bachelor', 'master', 'doctor'],
      default: 'bachelor'
    },
    address: { type: String, default: '' },
    emergencyContact: {
      name: { type: String, default: '' },
      phone: { type: String, default: '' }
    },
    remark: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
)

employeeSchema.index({ name: 'text', empNo: 'text', phone: 'text' })

module.exports = mongoose.model('Employee', employeeSchema)
