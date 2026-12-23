import request from '@/utils/request'

export function getRoleList() {
  return request.get('/roles')
}

export function getPermissionCatalog() {
  return request.get('/roles/permissions')
}

export function createRole(data) {
  return request.post('/roles', data)
}

export function updateRole(id, data) {
  return request.put(`/roles/${id}`, data)
}

export function deleteRole(id) {
  return request.delete(`/roles/${id}`)
}
