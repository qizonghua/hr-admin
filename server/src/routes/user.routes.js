const express = require('express')
const { authenticate, requirePermission } = require('../middleware/auth')
const controller = require('../controllers/user.controller')

const router = express.Router()

router.use(authenticate)

router.get('/', requirePermission('user:view'), controller.list)
router.post('/', requirePermission('user:create'), controller.create)
router.put('/:id/reset-password', requirePermission('user:update'), controller.resetPassword)
router.put('/:id', requirePermission('user:update'), controller.update)
router.delete('/:id', requirePermission('user:delete'), controller.remove)

module.exports = router
