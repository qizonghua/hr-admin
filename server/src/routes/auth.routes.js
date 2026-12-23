const express = require('express')
const { authenticate } = require('../middleware/auth')
const controller = require('../controllers/auth.controller')

const router = express.Router()

router.get('/public-key', controller.publicKey)
router.post('/login', controller.login)
router.get('/profile', authenticate, controller.profile)
router.put('/password', authenticate, controller.updatePassword)
router.post('/logout', authenticate, controller.logout)

module.exports = router
