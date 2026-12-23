<template>
  <aside class="sidebar-container" :class="{ collapsed: sidebarCollapsed }">
    <div class="logo">
      <div class="logo-mark">HR</div>
      <span v-show="!sidebarCollapsed" class="logo-text">云图 HR</span>
    </div>

    <el-scrollbar class="sidebar-scroll">
      <el-menu
        :default-active="$route.path"
        :collapse="sidebarCollapsed"
        :collapse-transition="false"
        background-color="#1d2939"
        text-color="#a6b1c2"
        active-text-color="#ffffff"
        router
        class="sidebar-menu"
      >
        <template v-for="group in menus">
          <div v-if="group.title && !sidebarCollapsed" :key="group.title" class="menu-group-title">
            {{ group.title }}
          </div>
          <el-menu-item v-for="item in group.items" :key="item.path" :index="item.path">
            <i :class="item.icon" />
            <span slot="title">{{ item.title }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-scrollbar>

    <div v-show="!sidebarCollapsed" class="sidebar-footer">
      <span>© 2026 云图科技</span>
    </div>
  </aside>
</template>

<script>
import { mapState } from 'vuex'

const MENU_GROUPS = [
  {
    title: '',
    items: [
      { path: '/dashboard', title: '工作台', icon: 'el-icon-data-line', permission: 'dashboard:view' },
      { path: '/employees', title: '员工管理', icon: 'el-icon-user-solid', permission: 'employee:view' },
      { path: '/departments', title: '部门管理', icon: 'el-icon-office-building', permission: 'department:view' },
      { path: '/positions', title: '岗位管理', icon: 'el-icon-suitcase', permission: 'position:view' }
    ]
  },
  {
    title: '权限管理',
    items: [
      { path: '/system/roles', title: '角色权限', icon: 'el-icon-lock', permission: 'role:view' },
      { path: '/system/users', title: '系统用户', icon: 'el-icon-s-custom', permission: 'user:view' }
    ]
  }
]

export default {
  name: 'Sidebar',
  computed: {
    ...mapState('app', ['sidebarCollapsed']),
    menus() {
      const hasPermission = this.$store.getters['user/hasPermission']
      return MENU_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => hasPermission(item.permission))
      })).filter((group) => group.items.length > 0)
    }
  }
}
</script>

<style scoped>
.sidebar-container {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 224px;
  background: #1d2939;
  display: flex;
  flex-direction: column;
  transition: width 0.25s ease;
  z-index: 1000;
  overflow: hidden;
}

.sidebar-container.collapsed {
  width: 64px;
}

.logo {
  height: 56px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 18px;
  flex-shrink: 0;
  background: #182230;
}

.logo-mark {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: linear-gradient(135deg, #4b8dff, #2f6bef);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.logo-text {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
  white-space: nowrap;
}

.sidebar-scroll {
  flex: 1;
  overflow: hidden;
}

.sidebar-menu {
  border-right: none;
  padding: 8px 0;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 224px;
}

.menu-group-title {
  padding: 16px 20px 8px;
  font-size: 12px;
  color: #667085;
  white-space: nowrap;
}

.sidebar-menu ::v-deep .el-menu-item {
  height: 44px;
  line-height: 44px;
  margin: 2px 10px;
  border-radius: 6px;
}

.sidebar-menu ::v-deep .el-menu-item i {
  color: inherit;
  margin-right: 8px;
}

.sidebar-menu ::v-deep .el-menu-item:hover {
  background-color: #263445 !important;
}

.sidebar-menu ::v-deep .el-menu-item.is-active {
  background: linear-gradient(135deg, #3d7bfd, #2f6bef) !important;
  color: #fff !important;
}

.sidebar-container.collapsed .sidebar-menu ::v-deep .el-menu-item {
  margin: 2px 8px;
}

.sidebar-footer {
  padding: 14px 16px;
  font-size: 12px;
  color: #5d6b7f;
  border-top: 1px solid #263445;
  white-space: nowrap;
}
</style>
