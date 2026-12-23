<template>
  <div class="login-page">
    <div class="login-panel">
      <div class="brand-side">
        <div class="brand-logo">
          <span>HR</span>
        </div>
        <h1>云图 HR 人力资源管理系统</h1>
        <p class="brand-desc">一站式管理员工档案、组织架构、岗位编制与系统权限</p>
        <ul class="feature-list">
          <li><i class="el-icon-circle-check" /> 员工信息全生命周期维护</li>
          <li><i class="el-icon-circle-check" /> 部门树形结构与岗位编制管理</li>
          <li><i class="el-icon-circle-check" /> 基于角色的细粒度权限控制</li>
          <li><i class="el-icon-circle-check" /> JWT 鉴权 + RSA 加密登录</li>
        </ul>
        <div class="deco deco-one" />
        <div class="deco deco-two" />
        <div class="deco deco-three" />
      </div>

      <div class="form-side">
        <h2>欢迎登录</h2>
        <p class="form-sub">请使用企业账号登录人力资源管理后台</p>

        <el-form ref="form" :model="form" :rules="rules" @submit.native.prevent>
          <el-form-item prop="username">
            <el-input
              v-model="form.username"
              size="medium"
              prefix-icon="el-icon-user"
              placeholder="请输入用户名"
              clearable
            />
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              type="password"
              size="medium"
              prefix-icon="el-icon-lock"
              placeholder="请输入密码"
              show-password
              @keyup.enter.native="handleLogin"
            />
          </el-form-item>

          <div class="login-options">
            <el-checkbox v-model="rememberUsername">记住用户名</el-checkbox>
            <span class="encrypt-tag"><i class="el-icon-lock" /> RSA 加密传输</span>
          </div>

          <el-button
            type="primary"
            size="medium"
            class="login-btn"
            :loading="loading"
            @click="handleLogin"
          >
            {{ loading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form>

        <div class="demo-accounts">
          <div class="demo-title">演示账号（点击自动填充）</div>
          <div class="demo-list">
            <span class="demo-item" @click="fillAccount('admin', 'Admin@123')">
              admin / Admin@123
            </span>
            <span class="demo-item" @click="fillAccount('hr', 'HR@123456')">
              hr / HR@123456
            </span>
            <span class="demo-item" @click="fillAccount('viewer', 'Viewer@123')">
              viewer / Viewer@123
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="login-footer">© 2026 云图科技 · 人力资源后台管理系统</div>
  </div>
</template>

<script>
import { Message } from 'element-ui'

const REMEMBER_KEY = 'hr_remember_username'

export default {
  name: 'Login',
  data() {
    return {
      loading: false,
      rememberUsername: false,
      form: {
        username: '',
        password: ''
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于 6 位', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    const remembered = localStorage.getItem(REMEMBER_KEY)
    if (remembered) {
      this.form.username = remembered
      this.rememberUsername = true
    }
  },
  methods: {
    fillAccount(username, password) {
      this.form.username = username
      this.form.password = password
    },
    handleLogin() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        this.loading = true
        try {
          await this.$store.dispatch('user/login', {
            username: this.form.username.trim(),
            password: this.form.password
          })
          if (this.rememberUsername) {
            localStorage.setItem(REMEMBER_KEY, this.form.username.trim())
          } else {
            localStorage.removeItem(REMEMBER_KEY)
          }
          Message.success('登录成功，欢迎回来')
          const redirect = this.$route.query.redirect || '/dashboard'
          this.$router.replace(redirect)
        } catch (err) {
          // 错误提示由请求拦截器统一处理
        } finally {
          this.loading = false
        }
      })
    }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 15% 20%, #1b3558 0%, #0e1726 45%, #0a101c 100%);
  padding: 32px 20px;
}

.login-panel {
  width: 940px;
  max-width: 100%;
  min-height: 560px;
  display: flex;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.45);
  background: #fff;
}

.brand-side {
  position: relative;
  width: 46%;
  padding: 52px 42px;
  color: #fff;
  background: linear-gradient(150deg, #2f6bef 0%, #1b4bc4 55%, #133a9e 100%);
  overflow: hidden;
}

.brand-logo {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 28px;
}

.brand-logo span {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1px;
}

.brand-side h1 {
  position: relative;
  z-index: 2;
  font-size: 25px;
  line-height: 1.4;
  margin: 0 0 14px;
  font-weight: 600;
}

.brand-desc {
  position: relative;
  z-index: 2;
  font-size: 13px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.78);
  margin: 0 0 34px;
}

.feature-list {
  position: relative;
  z-index: 2;
  list-style: none;
  padding: 0;
  margin: 0;
}

.feature-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 16px;
}

.feature-list li i {
  font-size: 15px;
  color: #8fe3b0;
}

.deco {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.deco-one {
  width: 260px;
  height: 260px;
  right: -110px;
  top: -90px;
  background: rgba(255, 255, 255, 0.06);
}

.deco-two {
  width: 160px;
  height: 160px;
  right: -40px;
  bottom: -60px;
  background: rgba(255, 255, 255, 0.05);
}

.deco-three {
  width: 90px;
  height: 90px;
  left: -30px;
  bottom: 80px;
  background: rgba(255, 255, 255, 0.04);
}

.form-side {
  flex: 1;
  padding: 56px 54px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.form-side h2 {
  font-size: 24px;
  margin: 0 0 8px;
  color: #1f2d3d;
}

.form-sub {
  font-size: 13px;
  color: #909399;
  margin: 0 0 28px;
}

.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.encrypt-tag {
  font-size: 12px;
  color: #67c23a;
  display: flex;
  align-items: center;
  gap: 4px;
}

.login-btn {
  width: 100%;
  height: 42px;
  font-size: 15px;
  letter-spacing: 4px;
}

.demo-accounts {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px dashed #e4e7ed;
}

.demo-title {
  font-size: 12px;
  color: #909399;
  margin-bottom: 10px;
}

.demo-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.demo-item {
  font-size: 12px;
  color: #5a6577;
  background: #f5f7fa;
  border-radius: 4px;
  padding: 6px 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.demo-item:hover {
  background: #ecf3ff;
  color: #2f6bef;
}

.login-footer {
  margin-top: 26px;
  font-size: 12px;
  color: #6b7a90;
}

@media (max-width: 900px) {
  .brand-side {
    display: none;
  }

  .form-side {
    padding: 40px 30px;
  }
}
</style>
