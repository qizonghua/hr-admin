import request from '@/utils/request'

export function getPublicKey() {
  return request.get('/auth/public-key')
}

export function login(data) {
  return request.post('/auth/login', data)
}

export function getProfile() {
  return request.get('/auth/profile')
}

export function updatePassword(data) {
  return request.put('/auth/password', data)
}

export function logout() {
  return request.post('/auth/logout')
}
