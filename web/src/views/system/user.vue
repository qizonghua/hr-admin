<template>
  <div class="page-container">
    <SearchBar @search="handleSearch" @reset="handleReset">
      <el-form-item label="关键字">
        <el-input
          v-model="query.keyword"
          placeholder="用户名 / 姓名 / 手机号"
          clearable
          style="width: 200px"
          @keyup.enter.native="handleSearch"
        />
      </el-form-item>
      <el-form-item label="角色">
        <el-select
          v-model="query.role"
          placeholder="全部角色"
          clearable
          style="width: 160px"
          @change="handleSearch"
        >
          <el-option v-for="item in roles" :key="item._id" :label="item.name" :value="item._id" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select
          v-model="query.status"
          placeholder="全部状态"
          clearable
          style="width: 120px"
          @change="handleSearch"
        >
          <el-option label="启用" value="active" />
          <el-option label="停用" value="disabled" />
        </el-select>
      </el-form-item>
      <template slot="actions">
        <el-button v-permission="'user:create'" type="primary" icon="el-icon-plus" @click="openCreate">
          新增用户
        </el-button>
      </template>
    </SearchBar>

    <div class="page-card">
      <div class="card-header">
        <h3>系统用户<span class="sub">共 {{ total }} 个账号</span></h3>
        <el-button icon="el-icon-refresh" circle @click="fetchList" />
      </div>

      <el-table v-loading="loading" :data="list" border size="small">
        <el-table-column label="账号" min-width="180">
          <template slot-scope="{ row }">
            <EmployeeCell :name="row.name" :sub="row.username" />
          </template>
        </el-table-column>
        <el-table-column label="角色" width="140">
          <template slot-scope="{ row }">
            <el-tag size="mini" :type="row.role && row.role.code === 'super_admin' ? 'danger' : 'primary'" effect="plain">
              {{ row.role ? row.role.name : '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="130">
          <template slot-scope="{ row }">{{ row.phone || '-' }}</template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="170">
          <template slot-scope="{ row }">{{ row.email || '-' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template slot-scope="{ row }">
            <StatusTag :value="row.status" :map="ENABLE_STATUS" />
          </template>
        </el-table-column>
        <el-table-column label="最后登录" width="160">
          <template slot-scope="{ row }">{{ formatDateTime(row.lastLoginAt) }}</template>
        </el-table-column>
        <el-table-column label="创建时间" width="160">
          <template slot-scope="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="{ row }">
            <div class="table-actions">
              <el-button v-permission="'user:update'" type="text" size="mini" @click="openEdit(row)">
                编辑
              </el-button>
              <el-button
                v-permission="'user:update'"
                type="text"
                size="mini"
                @click="handleResetPassword(row)"
              >
                重置密码
              </el-button>
              <el-button
                v-permission="'user:delete'"
                type="text"
                size="mini"
                class="danger-text"
                :disabled="isSelf(row)"
                @click="handleDelete(row)"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <AppPagination
        :page.sync="query.page"
        :page-size.sync="query.pageSize"
        :total="total"
        @change="fetchList"
      />
    </div>

    <FormDialog
      :visible.sync="dialogVisible"
      :title="dialogMode === 'create' ? '新增系统用户' : '编辑系统用户'"
      width="600px"
      :loading="submitting"
      @confirm="submitForm"
      @close="resetForm"
    >
      <el-form ref="form" :model="form" :rules="rules" label-width="90px" size="small">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input
                v-model="form.username"
                placeholder="登录账号"
                maxlength="20"
                :disabled="dialogMode === 'edit'"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入姓名" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col v-if="dialogMode === 'create'" :span="12">
            <el-form-item label="初始密码" prop="password">
              <el-input
                v-model="form.password"
                type="password"
                show-password
                placeholder="不少于 6 位"
                autocomplete="new-password"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色" prop="role">
              <el-select v-model="form.role" placeholder="请选择角色" style="width: 100%">
                <el-option
                  v-for="item in roles"
                  :key="item._id"
                  :label="item.name"
                  :value="item._id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号">
              <el-input v-model="form.phone" placeholder="选填" maxlength="11" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder="选填" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-radio-group v-model="form.status">
                <el-radio label="active">启用</el-radio>
                <el-radio label="disabled">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="form-tip">
          <i class="el-icon-lock" />
          {{ dialogMode === 'create' ? '初始密码将使用 RSA 公钥加密后传输' : '如需修改密码请使用「重置密码」功能' }}
        </div>
      </el-form>
    </FormDialog>
  </div>
</template>

<script>
import { Message, MessageBox } from 'element-ui'
import SearchBar from '@/components/SearchBar.vue'
import AppPagination from '@/components/AppPagination.vue'
import FormDialog from '@/components/FormDialog.vue'
import EmployeeCell from '@/components/EmployeeCell.vue'
import StatusTag from '@/components/StatusTag.vue'
import { getUserList, createUser, updateUser, resetUserPassword, deleteUser } from '@/api/user'
import { getRoleList } from '@/api/role'
import { encryptText } from '@/utils/rsa'
import { formatDateTime, ENABLE_STATUS } from '@/utils/format'

function createEmptyForm() {
  return {
    _id: '',
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    role: '',
    status: 'active'
  }
}

export default {
  name: 'SystemUser',
  components: { SearchBar, AppPagination, FormDialog, EmployeeCell, StatusTag },
  data() {
    return {
      loading: false,
      submitting: false,
      list: [],
      total: 0,
      roles: [],
      query: {
        page: 1,
        pageSize: 10,
        keyword: '',
        role: '',
        status: ''
      },
      dialogVisible: false,
      dialogMode: 'create',
      form: createEmptyForm(),
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { pattern: /^[A-Za-z0-9_]{3,20}$/, message: '用户名为 3-20 位字母、数字或下划线', trigger: 'blur' }
        ],
        name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
        password: [
          { required: true, message: '请输入初始密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于 6 位', trigger: 'blur' }
        ],
        role: [{ required: true, message: '请选择角色', trigger: 'change' }],
        email: [{ type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }]
      },
      ENABLE_STATUS
    }
  },
  created() {
    this.fetchList()
    this.fetchRoles()
  },
  methods: {
    formatDateTime,
    isSelf(row) {
      const user = this.$store.getters['user/userInfo']
      return user && user.id === row.id
    },
    async fetchList() {
      this.loading = true
      try {
        const data = await getUserList({
          page: this.query.page,
          pageSize: this.query.pageSize,
          keyword: this.query.keyword,
          role: this.query.role || '',
          status: this.query.status || ''
        })
        this.list = data.list
        this.total = data.total
      } catch (err) {
        this.list = []
        this.total = 0
      } finally {
        this.loading = false
      }
    },
    async fetchRoles() {
      try {
        this.roles = await getRoleList()
      } catch (err) {
        this.roles = []
      }
    },
    handleSearch() {
      this.query.page = 1
      this.fetchList()
    },
    handleReset() {
      this.query = {
        page: 1,
        pageSize: this.query.pageSize,
        keyword: '',
        role: '',
        status: ''
      }
      this.fetchList()
    },
    resetForm() {
      this.form = createEmptyForm()
      this.$refs.form && this.$refs.form.clearValidate()
    },
    openCreate() {
      this.dialogMode = 'create'
      this.form = createEmptyForm()
      this.dialogVisible = true
    },
    openEdit(row) {
      this.dialogMode = 'edit'
      this.form = {
        _id: row.id,
        username: row.username,
        password: '',
        name: row.name,
        email: row.email || '',
        phone: row.phone || '',
        role: row.role ? row.role.id : '',
        status: row.status
      }
      this.dialogVisible = true
    },
    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        this.submitting = true
        try {
          if (this.dialogMode === 'create') {
            const password = await encryptText(this.form.password)
            await createUser({
              username: this.form.username,
              password,
              name: this.form.name,
              email: this.form.email,
              phone: this.form.phone,
              role: this.form.role,
              status: this.form.status
            })
            Message.success('新增系统用户成功')
          } else {
            await updateUser(this.form._id, {
              name: this.form.name,
              email: this.form.email,
              phone: this.form.phone,
              role: this.form.role,
              status: this.form.status
            })
            Message.success('更新系统用户成功')
          }
          this.dialogVisible = false
          this.fetchList()
        } catch (err) {
          // 错误已统一提示
        } finally {
          this.submitting = false
        }
      })
    },
    handleResetPassword(row) {
      MessageBox.prompt(`请输入 ${row.username} 的新密码（不少于 6 位）`, '重置密码', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputType: 'password',
        inputPattern: /^.{6,}$/,
        inputErrorMessage: '密码长度不能少于 6 位'
      })
        .then(async ({ value }) => {
          const password = await encryptText(value)
          await resetUserPassword(row.id, { password })
          Message.success('重置密码成功')
        })
        .catch(() => {})
    },
    handleDelete(row) {
      MessageBox.confirm(`确定删除系统用户「${row.username}」吗？`, '删除确认', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          await deleteUser(row.id)
          Message.success('删除系统用户成功')
          if (this.list.length === 1 && this.query.page > 1) {
            this.query.page -= 1
          }
          this.fetchList()
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.form-tip {
  font-size: 12px;
  color: #909399;
  padding-left: 90px;
}

.form-tip i {
  color: #67c23a;
  margin-right: 4px;
}

.danger-text {
  color: #f56c6c;
}
</style>
