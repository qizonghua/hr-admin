<template>
  <div class="page-container">
    <div class="page-card">
      <div class="card-header">
        <h3>角色权限<span class="sub">共 {{ roles.length }} 个角色</span></h3>
        <div class="toolbar-right">
          <el-button icon="el-icon-refresh" circle @click="fetchRoles" />
          <el-button v-permission="'role:create'" type="primary" icon="el-icon-plus" @click="openCreate">
            新增角色
          </el-button>
        </div>
      </div>

      <el-table v-loading="loading" :data="roles" border size="small">
        <el-table-column prop="name" label="角色名称" min-width="140">
          <template slot-scope="{ row }">
            <span class="role-name">{{ row.name }}</span>
            <el-tag v-if="row.builtIn" size="mini" type="warning" effect="plain" class="builtin-tag">
              内置
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="角色编码" width="150" />
        <el-table-column label="描述" min-width="220" show-overflow-tooltip>
          <template slot-scope="{ row }">{{ row.description || '-' }}</template>
        </el-table-column>
        <el-table-column label="用户数" width="90" align="center">
          <template slot-scope="{ row }">{{ row.userCount }}</template>
        </el-table-column>
        <el-table-column label="权限点" width="100" align="center">
          <template slot-scope="{ row }">
            <el-tag size="mini" effect="plain">
              {{ row.code === 'super_admin' ? allPermissionCount : row.permissions.length }} 项
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160">
          <template slot-scope="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template slot-scope="{ row }">
            <div class="table-actions">
              <el-button v-permission="'role:update'" type="text" size="mini" @click="openEdit(row)">
                配置权限
              </el-button>
              <el-button
                v-permission="'role:delete'"
                type="text"
                size="mini"
                class="danger-text"
                :disabled="row.builtIn"
                @click="handleDelete(row)"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <FormDialog
      :visible.sync="dialogVisible"
      :title="dialogMode === 'create' ? '新增角色' : '配置角色权限'"
      width="680px"
      :loading="submitting"
      @confirm="submitForm"
      @close="resetForm"
    >
      <el-form ref="form" :model="form" :rules="rules" label-width="90px" size="small">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="角色名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入角色名称" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色编码" prop="code">
              <el-input
                v-model="form.code"
                placeholder="如 hr_specialist"
                maxlength="30"
                :disabled="form.builtIn"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="角色描述">
              <el-input v-model="form.description" placeholder="选填" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="权限配置">
              <div class="permission-tree" :class="{ 'is-disabled': form.code === 'super_admin' }">
                <el-tree
                  ref="permTree"
                  :data="permissionTree"
                  show-checkbox
                  node-key="key"
                  :props="{ label: 'label', children: 'children', disabled: 'disabled' }"
                  default-expand-all
                />
                <div v-if="form.code === 'super_admin'" class="permission-tip">
                  超级管理员默认拥有全部权限，无需单独配置
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </FormDialog>
  </div>
</template>

<script>
import { Message, MessageBox } from 'element-ui'
import FormDialog from '@/components/FormDialog.vue'
import {
  getRoleList,
  getPermissionCatalog,
  createRole,
  updateRole,
  deleteRole
} from '@/api/role'
import { formatDateTime } from '@/utils/format'

function createEmptyForm() {
  return {
    _id: '',
    name: '',
    code: '',
    description: '',
    permissions: [],
    builtIn: false
  }
}

export default {
  name: 'Role',
  components: { FormDialog },
  data() {
    return {
      loading: false,
      submitting: false,
      roles: [],
      catalog: [],
      dialogVisible: false,
      dialogMode: 'create',
      form: createEmptyForm(),
      rules: {
        name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
        code: [
          { required: true, message: '请输入角色编码', trigger: 'blur' },
          { pattern: /^[a-z][a-z0-9_]{1,29}$/, message: '编码为小写字母、数字或下划线', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    permissionTree() {
      const disabled = this.form.code === 'super_admin'
      return this.catalog.map((group) => ({
        key: `group:${group.key}`,
        label: group.label,
        disabled,
        children: group.children.map((item) => ({ key: item.code, label: item.label, disabled }))
      }))
    },
    allPermissions() {
      return this.catalog.reduce((list, group) => list.concat(group.children.map((item) => item.code)), [])
    },
    allPermissionCount() {
      return this.allPermissions.length
    }
  },
  created() {
    this.fetchRoles()
    this.fetchCatalog()
  },
  methods: {
    formatDateTime,
    async fetchRoles() {
      this.loading = true
      try {
        this.roles = await getRoleList()
      } catch (err) {
        this.roles = []
      } finally {
        this.loading = false
      }
    },
    async fetchCatalog() {
      try {
        this.catalog = await getPermissionCatalog()
      } catch (err) {
        this.catalog = []
      }
    },
    resetForm() {
      this.form = createEmptyForm()
      this.$refs.form && this.$refs.form.clearValidate()
    },
    openCreate() {
      this.dialogMode = 'create'
      this.form = createEmptyForm()
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.permTree && this.$refs.permTree.setCheckedKeys([])
      })
    },
    openEdit(row) {
      this.dialogMode = 'edit'
      this.form = {
        _id: row._id,
        name: row.name,
        code: row.code,
        description: row.description || '',
        permissions: row.permissions || [],
        builtIn: row.builtIn
      }
      this.dialogVisible = true
      this.$nextTick(() => {
        if (!this.$refs.permTree) return
        const keys = row.code === 'super_admin' ? this.allPermissions : row.permissions || []
        this.$refs.permTree.setCheckedKeys(keys)
      })
    },
    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        this.submitting = true
        try {
          const checked = this.form.code === 'super_admin'
            ? this.allPermissions
            : this.$refs.permTree.getCheckedKeys(true)
          const payload = {
            name: this.form.name,
            code: this.form.code,
            description: this.form.description,
            permissions: checked
          }
          if (this.dialogMode === 'create') {
            await createRole(payload)
            Message.success('新增角色成功')
          } else {
            await updateRole(this.form._id, payload)
            Message.success('角色权限更新成功')
          }
          this.dialogVisible = false
          this.fetchRoles()
        } catch (err) {
          // 错误已统一提示
        } finally {
          this.submitting = false
        }
      })
    },
    handleDelete(row) {
      MessageBox.confirm(`确定删除角色「${row.name}」吗？`, '删除确认', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          await deleteRole(row._id)
          Message.success('删除角色成功')
          this.fetchRoles()
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.role-name {
  font-weight: 500;
  color: #1f2d3d;
}

.builtin-tag {
  margin-left: 8px;
}

.permission-tree {
  width: 100%;
  max-height: 340px;
  overflow-y: auto;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 10px 12px;
  background: #fbfcfe;
}

.permission-tree.is-disabled {
  background: #f5f7fa;
}

.permission-tip {
  font-size: 12px;
  color: #909399;
  padding-top: 8px;
}

.danger-text {
  color: #f56c6c;
}
</style>
