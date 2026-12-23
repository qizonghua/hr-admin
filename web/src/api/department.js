import request from '@/utils/request'

export function getDepartmentTree() {
  return request.get('/departments/tree')
}

export function getDepartmentOptions() {
  return request.get('/departments/options')
}

export function createDepartment(data) {
  return request.post('/departments', data)
}

export function updateDepartment(id, data) {
  return request.put(`/departments/${id}`, data)
}

export function deleteDepartment(id) {
  return request.delete(`/departments/${id}`)
}
