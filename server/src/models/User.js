const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: [true, '用户名不能为空'], unique: true, trim: true },
    password: { type: String, required: [true, '密码不能为空'], select: false },
    name: { type: String, required: [true, '姓名不能为空'], trim: true },
    email: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
    status: { type: String, enum: ['active', 'disabled'], default: 'active' },
    lastLoginAt: { type: Date, default: null }
  },
  { timestamps: true, versionKey: false }
)

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 10)
  next()
})

userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password)
}

module.exports = mongoose.model('User', userSchema)
