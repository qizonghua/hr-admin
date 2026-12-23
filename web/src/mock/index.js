import MockAdapter from 'axios-mock-adapter'
import request from '@/utils/request'
import { getDb } from './data'
import { registerMock } from './handlers'

/**
 * Mock 模式入口：拦截 axios 实例请求，使用本地数据模拟后端接口
 */
export function setupMock() {
  const db = getDb()
  const mock = new MockAdapter(request, { delayResponse: 300 })
  registerMock(mock)
  // eslint-disable-next-line no-console
  console.log(
    '[mock] 演示模式已开启：',
    `员工 ${db.employees.length} / 部门 ${db.departments.length} / 岗位 ${db.positions.length} / 角色 ${db.roles.length} / 用户 ${db.users.length}`
  )
}
