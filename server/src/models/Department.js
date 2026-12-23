const mongoose = require('mongoose')

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, '部门名称不能为空'], trim: true },
    code: { type: String, required: [true, '部门编码不能为空'], unique: true, trim: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
    leader: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    sort: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'disabled'], default: 'active' },
    description: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
)

module.exports = mongoose.model('Department', departmentSchema)
