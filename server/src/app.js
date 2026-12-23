const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const routes = require('./routes')
const { notFound, errorHandler } = require('./middleware/error')

const app = express()

app.use(cors())
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

app.get('/api/health', (req, res) => {
  res.json({ code: 0, message: 'ok', data: { status: 'up', time: new Date().toISOString() } })
})

app.use('/api', routes)

app.use(notFound)
app.use(errorHandler)

module.exports = app
