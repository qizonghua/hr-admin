class AppError extends Error {
  constructor(message, status = 400, code) {
    super(message)
    this.status = status
    this.code = code || status
    this.isOperational = true
  }
}

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

const success = (res, data = null, message = '操作成功') => {
  res.json({ code: 0, message, data })
}

module.exports = { AppError, asyncHandler, success }
