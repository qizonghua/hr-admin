const express = require('express')
const { authenticate, requirePermission } = require('../middleware/auth')
const controller = require('../controllers/role.controller')

const router = express.Router()

router.use(authenticate)

router.get('/', requirePermission('role:view'), controller.list)
router.get('/permissions', requirePermission('role:view'), controller.permissionCatalog)
router.post('/', requirePermission('role:create'), controller.create)
router.put('/:id', requirePermission('role:update'), controller.update)
router.delete('/:id', requirePermission('role:delete'), controller.remove)

module.exports = router
