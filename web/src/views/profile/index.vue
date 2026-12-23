<template>
  <div class="page-container">
    <el-row :gutter="16">
      <el-col :xs="24" :md="10">
        <div class="page-card profile-card">
          <div class="profile-avatar">{{ avatar }}</div>
          <h3 class="profile-name">{{ user.name || user.username }}</h3>
          <el-tag size="small" effect="plain">{{ user.role ? user.role.name : '未分配角色' }}</el-tag>

          <el-descriptions :column="1" size="small" class="profile-desc">
            <el-descriptions-item label="登录账号">{{ user.username }}</el-descriptions-item>
            <el-descriptions-item label="姓名">{{ user.name || '-' }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ user.phone || '-' }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ user.email || '-' }}</el-descriptions-item>
            <el-descriptions-item label="账号状态">
              <StatusTag :value="user.status" :map="ENABLE_STATUS" />
            </el-descriptions-item>
            <el-descriptions-item label="最后登录">
              {{ formatDateTime(user.lastLoginAt) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </el-col>

      <el-col :xs="24" :md="14">
        <div class="page-card">
          <div class="card-header">
            <h3>修改密码</h3>
          </div>
          <el-form ref="form" :model="form" :rules="rules" label-width="90px" size="small" class="password-form">
            <el-form-item label="原密码" prop="oldPassword">
              <el-input v-model="form.oldPassword" type="password" show-password autocomplete="off" placeholder="请输入原密码" />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input v-model="form.newPassword" type="password" show-password autocomplete="off" placeholder="不少于 6 位" />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input v-model="form.confirmPassword" type="password" show-password autocomplete="off" placeholder="请再次输入新密码" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitting" @click="handleSubmit">保存修改</el-button>
              <span class="form-tip"><i class="el-icon-lock" /> 密码将通过 RSA 加密传输</span>
            </el-form-item>
          </el-form>
        </div>

        <div class="page-card">
          <div class="card-header">
            <h3>当前权限</h3>
            <span class="sub">共 {{ permissions.length }} 项</span>
          </div>
          <div class="permission-tags">
            <el-tag v-for="code in permissions" :key="code" size="mini" effect="plain" class="permission-tag">
              {{ code }}
            </el-tag>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { Message } from 'element-ui'
import StatusTag from '@/components/StatusTag.vue'
import { updatePassword } from '@/api/auth'
import { encryptText } from '@/utils/rsa'
import { avatarText, formatDateTime, ENABLE_STATUS } from '@/utils/format'

export default {
  name: 'Profile',
  components: { StatusTag },
  data() {
    const validateConfirm = (rule, value, callback) => {
      if (!value) return callback(new Error('请再次输入新密码'))
      if (value !== this.form.newPassword) return callback(new Error('两次输入的密码不一致'))
      callback()
    }
    return {
      submitting: false,
      form: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      rules: {
        oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于 6 位', trigger: 'blur' }
        ],
        confirmPassword: [{ required: true, validator: validateConfirm, trigger: 'blur' }]
      },
      ENABLE_STATUS
    }
  },
  computed: {
    user() {
      return this.$store.getters['user/userInfo'] || {}
    },
    permissions() {
      return this.$store.getters['user/permissions'] || []
    },
    avatar() {
      return avatarText(this.user.name || this.user.username)
    }
  },
  methods: {
    formatDateTime,
    handleSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        this.submitting = true
        try {
          const [oldPassword, newPassword] = await Promise.all([
            encryptText(this.form.oldPassword),
            encryptText(this.form.newPassword)
          ])
          await updatePassword({ oldPassword, newPassword })
          Message.success('密码修改成功，请重新登录')
          await this.$store.dispatch('user/logout')
          this.$router.replace('/login')
        } catch (err) {
          // 错误已统一提示
        } finally {
          this.submitting = false
        }
      })
    }
  }
}
</script>

<style scoped>
.profile-card {
  text-align: center;
  padding-top: 32px;
}

.profile-avatar {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  margin: 0 auto 14px;
  background: linear-gradient(135deg, #4b8dff, #2f6bef);
  color: #fff;
  font-size: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(47, 107, 239, 0.3);
}

.profile-name {
  margin: 0 0 10px;
  color: #1f2d3d;
}

.profile-desc {
  margin-top: 24px;
  text-align: left;
}

.profile-desc ::v-deep .el-descriptions-item__label {
  width: 90px;
  color: #909399;
}

.password-form {
  max-width: 460px;
  padding-top: 6px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-left: 12px;
}

.form-tip i {
  color: #67c23a;
}

.permission-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.permission-tag {
  font-family: Consolas, Monaco, monospace;
}
</style>
