const express = require('express')
const { authenticate, requirePermission } = require('../middleware/auth')
const controller = require('../controllers/employee.controller')

const router = express.Router()

router.use(authenticate)

router.get('/', requirePermission('employee:view'), controller.list)
router.get('/options', requirePermission('employee:view'), controller.options)
router.get('/:id', requirePermission('employee:view'), controller.detail)
router.post('/', requirePermission('employee:create'), controller.create)
router.put('/:id', requirePermission('employee:update'), controller.update)
router.delete('/:id', requirePermission('employee:delete'), controller.remove)

module.exports = router
