const { AppError } = require('../utils/response')

function notFound(req, res, next) {
  next(new AppError(`接口不存在: ${req.method} ${req.originalUrl}`, 404))
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || 500
  let message = err.message || '服务器内部错误'

  if (err.name === 'ValidationError') {
    status = 400
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join('；')
  } else if (err.name === 'CastError') {
    status = 400
    message = '请求参数格式不正确'
  } else if (err.code === 11000) {
    status = 409
    const field = Object.keys(err.keyValue || {}).join('、') || '字段'
    message = `数据已存在（${field} 重复）`
  } else if (err.type === 'entity.parse.failed') {
    status = 400
    message = '请求数据格式错误'
  }

  if (status >= 500) {
    console.error('[error]', err)
  }

  res.status(status).json({
    code: status,
    message,
    data: null
  })
}

module.exports = { notFound, errorHandler }
