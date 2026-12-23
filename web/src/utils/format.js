export const GENDER = {
  male: '男',
  female: '女'
}

export const EDUCATION = {
  high_school: '高中及以下',
  college: '大专',
  bachelor: '本科',
  master: '硕士',
  doctor: '博士'
}

export const EMPLOYMENT_STATUS = {
  probation: { text: '试用期', type: 'warning' },
  regular: { text: '正式', type: 'success' },
  resigned: { text: '已离职', type: 'info' }
}

export const ENABLE_STATUS = {
  active: { text: '启用', type: 'success' },
  disabled: { text: '停用', type: 'info' }
}

export const POSITION_CATEGORY = {
  management: '管理岗',
  technology: '技术岗',
  function: '职能岗',
  operation: '运营岗'
}

export function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  const pad = (num) => String(num).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function formatDateTime(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  const pad = (num) => String(num).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`
}

export function avatarText(name = '') {
  return name.trim().slice(0, 1) || '?'
}

/**
 * 将后端返回的部门树转换为 el-cascader 需要的结构
 */
export function toCascaderOptions(tree = []) {
  return tree.map((item) => ({
    id: item._id,
    value: item._id,
    label: item.name,
    children: item.children && item.children.length ? toCascaderOptions(item.children) : undefined
  }))
}
