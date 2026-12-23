import store from '@/store'

/**
 * v-permission="'employee:create'" 或 v-permission="['employee:create','employee:update']"
 * 无权限时直接移除按钮
 */
function checkPermission(value) {
  const roleCode = store.getters['user/roleCode']
  if (roleCode === 'super_admin') return true
  const permissions = store.getters['user/permissions']
  const required = Array.isArray(value) ? value : [value]
  return required.some((code) => permissions.includes(code))
}

export default {
  inserted(el, binding) {
    if (!binding.value) return
    if (!checkPermission(binding.value)) {
      el.parentNode && el.parentNode.removeChild(el)
    }
  }
}
