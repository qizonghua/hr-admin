const express = require('express')
const { authenticate, requirePermission } = require('../middleware/auth')
const controller = require('../controllers/department.controller')

const router = express.Router()

router.use(authenticate)

router.get('/tree', requirePermission('department:view'), controller.tree)
router.get('/options', requirePermission('department:view'), controller.flatList)
router.post('/', requirePermission('department:create'), controller.create)
router.put('/:id', requirePermission('department:update'), controller.update)
router.delete('/:id', requirePermission('department:delete'), controller.remove)

module.exports = router
