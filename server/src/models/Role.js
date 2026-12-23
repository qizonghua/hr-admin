const mongoose = require('mongoose')

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, '角色名称不能为空'], trim: true },
    code: { type: String, required: [true, '角色编码不能为空'], unique: true, trim: true },
    description: { type: String, default: '' },
    permissions: { type: [String], default: [] },
    builtIn: { type: Boolean, default: false }
  },
  { timestamps: true, versionKey: false }
)

module.exports = mongoose.model('Role', roleSchema)
