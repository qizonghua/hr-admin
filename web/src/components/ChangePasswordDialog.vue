<template>
  <FormDialog
    :visible="visible"
    title="修改密码"
    width="460px"
    :loading="submitting"
    confirm-text="确认修改"
    @update:visible="handleVisibleChange"
    @confirm="handleSubmit"
  >
    <el-form ref="form" :model="form" :rules="rules" label-width="90px" size="small">
      <el-form-item label="原密码" prop="oldPassword">
        <el-input v-model="form.oldPassword" type="password" show-password autocomplete="off" placeholder="请输入原密码" />
      </el-form-item>
      <el-form-item label="新密码" prop="newPassword">
        <el-input v-model="form.newPassword" type="password" show-password autocomplete="off" placeholder="不少于 6 位" />
      </el-form-item>
      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input v-model="form.confirmPassword" type="password" show-password autocomplete="off" placeholder="请再次输入新密码" />
      </el-form-item>
      <div class="password-tip">
        <i class="el-icon-lock" />
        密码将通过 RSA 公钥加密后传输
      </div>
    </el-form>
  </FormDialog>
</template>

<script>
import FormDialog from '@/components/FormDialog.vue'
import { updatePassword } from '@/api/auth'
import { encryptText } from '@/utils/rsa'

export default {
  name: 'ChangePasswordDialog',
  components: { FormDialog },
  props: {
    visible: { type: Boolean, default: false }
  },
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
      }
    }
  },
  methods: {
    handleVisibleChange(val) {
      this.$emit('update:visible', val)
      if (!val) {
        this.resetForm()
      }
    },
    resetForm() {
      this.form.oldPassword = ''
      this.form.newPassword = ''
      this.form.confirmPassword = ''
      this.$refs.form && this.$refs.form.clearValidate()
    },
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
          this.$emit('update:visible', false)
          this.resetForm()
          this.$emit('success')
        } catch (err) {
          // 错误提示已由请求拦截器统一处理
        } finally {
          this.submitting = false
        }
      })
    }
  }
}
</script>

<style scoped>
.password-tip {
  font-size: 12px;
  color: #909399;
  padding-left: 90px;
  line-height: 1.6;
}

.password-tip i {
  margin-right: 4px;
  color: #67c23a;
}
</style>
