<template>
  <div class="navbar">
    <div class="navbar-left">
      <i
        class="collapse-btn"
        :class="sidebarCollapsed ? 'el-icon-s-unfold' : 'el-icon-s-fold'"
        @click="toggleSidebar"
      />
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item v-if="route.meta.group">{{ route.meta.group }}</el-breadcrumb-item>
        <el-breadcrumb-item>{{ route.meta.title }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="navbar-right">
      <el-tooltip effect="dark" content="刷新页面" placement="bottom">
        <i class="nav-icon el-icon-refresh" @click="reloadPage" />
      </el-tooltip>

      <el-dropdown trigger="click" @command="handleCommand">
        <div class="user-info">
          <div class="user-avatar">{{ avatar }}</div>
          <div class="user-meta">
            <span class="user-name">{{ displayName }}</span>
            <span class="user-role">{{ roleName }}</span>
          </div>
          <i class="el-icon-arrow-down" />
        </div>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="profile" icon="el-icon-user">个人中心</el-dropdown-item>
          <el-dropdown-item command="password" icon="el-icon-key">修改密码</el-dropdown-item>
          <el-dropdown-item command="logout" icon="el-icon-switch-button" divided>
            退出登录
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>

    <ChangePasswordDialog :visible.sync="passwordVisible" @success="handlePasswordChanged" />
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { Message, MessageBox } from 'element-ui'
import ChangePasswordDialog from '@/components/ChangePasswordDialog.vue'
import { avatarText } from '@/utils/format'

export default {
  name: 'Navbar',
  components: { ChangePasswordDialog },
  data() {
    return {
      passwordVisible: false
    }
  },
  computed: {
    ...mapState('app', ['sidebarCollapsed']),
    route() {
      return this.$route
    },
    displayName() {
      return this.$store.getters['user/displayName']
    },
    roleName() {
      const user = this.$store.getters['user/userInfo']
      return user && user.role ? user.role.name : ''
    },
    avatar() {
      return avatarText(this.displayName)
    }
  },
  methods: {
    toggleSidebar() {
      this.$store.commit('app/TOGGLE_SIDEBAR')
    },
    reloadPage() {
      window.location.reload()
    },
    handleCommand(command) {
      if (command === 'profile') {
        this.$router.push('/profile')
      } else if (command === 'password') {
        this.passwordVisible = true
      } else if (command === 'logout') {
        this.handleLogout()
      }
    },
    handleLogout() {
      MessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '退出',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          await this.$store.dispatch('user/logout')
          Message.success('已退出登录')
          this.$router.replace('/login')
        })
        .catch(() => {})
    },
    async handlePasswordChanged() {
      await this.$store.dispatch('user/logout')
      Message.success('密码已修改，请重新登录')
      this.$router.replace('/login')
    }
  }
}
</script>

<style scoped>
.navbar {
  height: 56px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.06);
  position: sticky;
  top: 0;
  z-index: 900;
}

.navbar-left,
.navbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  font-size: 20px;
  color: #5a6577;
  cursor: pointer;
}

.collapse-btn:hover {
  color: #2f6bef;
}

.nav-icon {
  font-size: 18px;
  color: #5a6577;
  cursor: pointer;
}

.nav-icon:hover {
  color: #2f6bef;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 6px;
}

.user-info:hover {
  background: #f5f7fa;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4b8dff, #2f6bef);
  color: #fff;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.user-name {
  font-size: 13px;
  color: #1f2d3d;
  font-weight: 500;
}

.user-role {
  font-size: 11px;
  color: #909399;
}

.el-breadcrumb {
  font-size: 13px;
}
</style>
