require('dotenv').config()

const path = require('path')

module.exports = {
  port: Number(process.env.PORT) || 3000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hr_admin',
  jwtSecret: process.env.JWT_SECRET || 'hr-admin-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  keyDir: path.resolve(__dirname, '../../keys')
}
