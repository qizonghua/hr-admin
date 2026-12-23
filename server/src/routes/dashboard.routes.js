const express = require('express')
const { authenticate } = require('../middleware/auth')
const controller = require('../controllers/dashboard.controller')

const router = express.Router()

router.get('/summary', authenticate, controller.summary)

module.exports = router
