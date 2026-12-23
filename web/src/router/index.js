import Vue from 'vue'
import VueRouter from 'vue-router'
import { Message } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'
import Layout from '@/layout/index.vue'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '工作台', icon: 'el-icon-data-line', permission: 'dashboard:view', menu: true }
      },
      {
        path: 'employees',
        name: 'Employee',
        component: () => import('@/views/employee/index.vue'),
        meta: { title: '员工管理', icon: 'el-icon-user-solid', permission: 'employee:view', menu: true }
      },
      {
        path: 'departments',
        name: 'Department',
        component: () => import('@/views/department/index.vue'),
        meta: {
          title: '部门管理',
          icon: 'el-icon-office-building',
          permission: 'department:view',
          menu: true
        }
      },
      {
        path: 'positions',
        name: 'Position',
        component: () => import('@/views/position/index.vue'),
        meta: { title: '岗位管理', icon: 'el-icon-suitcase', permission: 'position:view', menu: true }
      },
      {
        path: 'system/roles',
        name: 'Role',
        component: () => import('@/views/system/role.vue'),
        meta: {
          title: '角色权限',
          icon: 'el-icon-lock',
          permission: 'role:view',
          menu: true,
          group: '权限管理'
        }
      },
      {
        path: 'system/users',
        name: 'SystemUser',
        component: () => import('@/views/system/user.vue'),
        meta: {
          title: '系统用户',
          icon: 'el-icon-s-custom',
          permission: 'user:view',
          menu: true,
          group: '权限管理'
        }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/index.vue'),
        meta: { title: '个人中心', icon: 'el-icon-setting' }
      }
    ]
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '无权限' }
  },
  {
    path: '*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '页面不存在' }
  }
]

const router = new VueRouter({
  mode: 'hash',
  routes,
  scrollBehavior: () => ({ x: 0, y: 0 })
})

router.beforeEach(async (to, from, next) => {
  document.title = to.meta && to.meta.title ? `${to.meta.title} - 云图 HR` : '云图 HR'

  const token = getToken()

  if (to.path === '/login') {
    return token ? next('/dashboard') : next()
  }

  if (!token) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  // 刷新页面后通过 token 拉取最新用户信息与权限
  if (!store.state.user.userInfo) {
    try {
      await store.dispatch('user/fetchProfile')
    } catch (err) {
      await store.dispatch('user/resetState')
      return next({ path: '/login', query: { redirect: to.fullPath } })
    }
  }

  const permission = to.meta && to.meta.permission
  if (permission && !store.getters['user/hasPermission'](permission)) {
    Message.error('没有权限访问该页面')
    return next('/403')
  }

  next()
})

export default router
