const config = require('./config')
const connectDatabase = require('./config/db')
const { initRsaKeys } = require('./utils/rsa')
const app = require('./app')

async function bootstrap() {
  initRsaKeys()
  await connectDatabase()

  app.listen(config.port, () => {
    console.log(`[server] 人力资源后台服务已启动: http://localhost:${config.port}/api`)
  })
}

bootstrap().catch((err) => {
  console.error('[server] 启动失败:', err.message)
  process.exit(1)
})
