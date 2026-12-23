const express = require('express')
const { authenticate, requirePermission } = require('../middleware/auth')
const controller = require('../controllers/position.controller')

const router = express.Router()

router.use(authenticate)

router.get('/', requirePermission('position:view'), controller.list)
router.get('/options', requirePermission('position:view'), controller.options)
router.post('/', requirePermission('position:create'), controller.create)
router.put('/:id', requirePermission('position:update'), controller.update)
router.delete('/:id', requirePermission('position:delete'), controller.remove)

module.exports = router
