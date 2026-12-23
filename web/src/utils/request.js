import axios from 'axios'
import { Message } from 'element-ui'
import { getToken, clearAuth } from '@/utils/auth'

const STATUS_MESSAGE = {
  400: '请求参数错误',
  401: '登录状态已失效，请重新登录',
  403: '没有权限执行该操作',
  404: '请求的资源不存在',
  409: '数据冲突，请刷新后重试',
  429: '操作过于频繁，请稍后再试',
  500: '服务器内部错误，请稍后重试',
  502: '网关异常，请稍后重试',
  503: '服务暂不可用，请稍后重试'
}

let messageInstance = null

/**
 * 统一错误提示：同一时间只保留一条提示，避免并发请求刷屏
 */
function showError(message, duration = 2600) {
  if (!message) return
  if (messageInstance) {
    messageInstance.close()
    messageInstance = null
  }
  messageInstance = Message({
    message,
    type: 'error',
    duration,
    showClose: true,
    onClose: () => {
      messageInstance = null
    }
  })
}

function redirectToLogin() {
  clearAuth()
  const current = window.location.hash.replace(/^#/, '') || '/'
  if (current.startsWith('/login')) return
  const redirect = encodeURIComponent(current)
  window.location.href = `${window.location.pathname}#/login?redirect=${redirect}`
}

const service = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截：自动携带 JWT
service.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截：剥离统一响应结构 + 统一错误处理
service.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res && typeof res.code !== 'undefined' && res.code !== 0) {
      showError(res.message || '操作失败')
      return Promise.reject(new Error(res.message || '操作失败'))
    }
    return res ? res.data : null
  },
  (error) => {
    const { response, code } = error

    if (code === 'ECONNABORTED' || /timeout/i.test(error.message || '')) {
      showError('请求超时，请稍后重试')
      return Promise.reject(error)
    }

    if (!response) {
      showError('网络连接失败，请检查后端服务是否已启动')
      return Promise.reject(error)
    }

    const status = response.status
    const message = (response.data && response.data.message) || STATUS_MESSAGE[status] || `请求失败（${status}）`

    if (status === 401) {
      showError(message)
      redirectToLogin()
      return Promise.reject(error)
    }

    showError(message)
    return Promise.reject(error)
  }
)

export default service
