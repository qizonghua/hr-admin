const mongoose = require('mongoose')
const config = require('./index')

async function connectDatabase() {
  mongoose.set('strictQuery', true)
  await mongoose.connect(config.mongodbUri, {
    serverSelectionTimeoutMS: 8000
  })
  console.log(`[db] MongoDB 已连接: ${config.mongodbUri}`)
}

module.exports = connectDatabase
