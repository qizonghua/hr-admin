const mongoose = require('mongoose')

const positionSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, '岗位名称不能为空'], trim: true },
    code: { type: String, required: [true, '岗位编码不能为空'], unique: true, trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
    category: {
      type: String,
      enum: ['management', 'technology', 'function', 'operation'],
      default: 'function'
    },
    level: { type: String, default: 'P1' },
    headcount: { type: Number, default: 1, min: 1 },
    status: { type: String, enum: ['active', 'disabled'], default: 'active' },
    description: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
)

module.exports = mongoose.model('Position', positionSchema)
