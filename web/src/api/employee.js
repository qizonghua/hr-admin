import request from '@/utils/request'

export function getEmployeeList(params) {
  return request.get('/employees', { params })
}

export function getEmployeeDetail(id) {
  return request.get(`/employees/${id}`)
}

export function createEmployee(data) {
  return request.post('/employees', data)
}

export function updateEmployee(id, data) {
  return request.put(`/employees/${id}`, data)
}

export function deleteEmployee(id) {
  return request.delete(`/employees/${id}`)
}
