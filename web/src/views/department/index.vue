<template>
  <div class="page-container">
    <div class="page-card">
      <div class="card-header">
        <h3>组织架构<span class="sub">共 {{ totalCount }} 个部门</span></h3>
        <div class="toolbar-right">
          <el-button icon="el-icon-refresh" circle @click="fetchTree" />
          <el-button v-permission="'department:create'" type="primary" icon="el-icon-plus" @click="openCreate()">
            新增部门
          </el-button>
        </div>
      </div>

      <el-table
        v-loading="loading"
        :data="tree"
        row-key="_id"
        border
        size="small"
        default-expand-all
        :tree-props="{ children: 'children' }"
      >
        <el-table-column label="部门名称" min-width="220">
          <template slot-scope="{ row }">
            <i class="el-icon-office-building dept-icon" />
            <span class="dept-name">{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="部门编码" width="130" />
        <el-table-column label="负责人" width="110">
          <template slot-scope="{ row }">{{ row.leader || '-' }}</template>
        </el-table-column>
        <el-table-column label="联系电话" width="140">
          <template slot-scope="{ row }">{{ row.phone || '-' }}</template>
        </el-table-column>
        <el-table-column label="员工数" width="100" align="center">
          <template slot-scope="{ row }">
            <el-tag size="mini" type="info" effect="plain">{{ row.employeeCount }} 人</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="排序" width="80" align="center">
          <template slot-scope="{ row }">{{ row.sort }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template slot-scope="{ row }">
            <StatusTag :value="row.status" :map="ENABLE_STATUS" />
          </template>
        </el-table-column>
        <el-table-column label="描述" min-width="180" show-overflow-tooltip>
          <template slot-scope="{ row }">{{ row.description || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="210" fixed="right">
          <template slot-scope="{ row }">
            <div class="table-actions">
              <el-button
                v-permission="'department:create'"
                type="text"
                size="mini"
                @click="openCreate(row)"
              >
                新增下级
              </el-button>
              <el-button v-permission="'department:update'" type="text" size="mini" @click="openEdit(row)">
                编辑
              </el-button>
              <el-button
                v-permission="'department:delete'"
                type="text"
                size="mini"
                class="danger-text"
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
      :title="dialogMode === 'create' ? '新增部门' : '编辑部门'"
      width="560px"
      :loading="submitting"
      @confirm="submitForm"
      @close="resetForm"
    >
      <el-form ref="form" :model="form" :rules="rules" label-width="90px" size="small">
        <el-form-item label="上级部门">
          <el-cascader
            v-model="form.parent"
            :options="deptOptions"
            :props="cascaderProps"
            clearable
            placeholder="不选择则为顶级部门"
            style="width: 100%"
          />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="部门名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入部门名称" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门编码" prop="code">
              <el-input v-model="form.code" placeholder="如 TECH" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-input v-model="form.leader" placeholder="请输入负责人" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="form.phone" placeholder="请输入联系电话" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input-number v-model="form.sort" :min="0" :max="999" controls-position="right" style="width: 100%" />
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
          <el-col :span="24">
            <el-form-item label="部门描述">
              <el-input v-model="form.description" type="textarea" :rows="3" maxlength="200" show-word-limit placeholder="选填" />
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
import StatusTag from '@/components/StatusTag.vue'
import {
  getDepartmentTree,
  createDepartment,
  updateDepartment,
  deleteDepartment
} from '@/api/department'
import { toCascaderOptions, ENABLE_STATUS } from '@/utils/format'

function countNodes(nodes) {
  return nodes.reduce((sum, node) => sum + 1 + countNodes(node.children || []), 0)
}

function createEmptyForm() {
  return {
    _id: '',
    parent: '',
    name: '',
    code: '',
    leader: '',
    phone: '',
    sort: 0,
    status: 'active',
    description: ''
  }
}

export default {
  name: 'Department',
  components: { FormDialog, StatusTag },
  data() {
    return {
      loading: false,
      submitting: false,
      tree: [],
      dialogVisible: false,
      dialogMode: 'create',
      form: createEmptyForm(),
      cascaderProps: {
        value: 'value',
        label: 'label',
        children: 'children',
        checkStrictly: true,
        emitPath: false
      },
      rules: {
        name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
        code: [
          { required: true, message: '请输入部门编码', trigger: 'blur' },
          { pattern: /^[A-Za-z0-9-]{2,20}$/, message: '编码为 2-20 位字母、数字或 -', trigger: 'blur' }
        ]
      },
      ENABLE_STATUS
    }
  },
  computed: {
    totalCount() {
      return countNodes(this.tree)
    },
    deptOptions() {
      return toCascaderOptions(this.tree)
    }
  },
  created() {
    this.fetchTree()
  },
  methods: {
    async fetchTree() {
      this.loading = true
      try {
        this.tree = await getDepartmentTree()
      } catch (err) {
        this.tree = []
      } finally {
        this.loading = false
      }
    },
    resetForm() {
      this.form = createEmptyForm()
      this.$refs.form && this.$refs.form.clearValidate()
    },
    openCreate(parent) {
      this.dialogMode = 'create'
      this.form = createEmptyForm()
      this.form.parent = parent ? parent._id : ''
      this.dialogVisible = true
    },
    openEdit(row) {
      this.dialogMode = 'edit'
      this.form = {
        _id: row._id,
        parent: row.parent || '',
        name: row.name,
        code: row.code,
        leader: row.leader || '',
        phone: row.phone || '',
        sort: row.sort || 0,
        status: row.status,
        description: row.description || ''
      }
      this.dialogVisible = true
    },
    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        this.submitting = true
        try {
          const payload = {
            parent: this.form.parent || null,
            name: this.form.name,
            code: this.form.code,
            leader: this.form.leader,
            phone: this.form.phone,
            sort: this.form.sort,
            status: this.form.status,
            description: this.form.description
          }
          if (this.dialogMode === 'create') {
            await createDepartment(payload)
            Message.success('新增部门成功')
          } else {
            await updateDepartment(this.form._id, payload)
            Message.success('更新部门成功')
          }
          this.dialogVisible = false
          this.fetchTree()
        } catch (err) {
          // 错误已统一提示
        } finally {
          this.submitting = false
        }
      })
    },
    handleDelete(row) {
      MessageBox.confirm(`确定删除部门「${row.name}」吗？`, '删除确认', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          await deleteDepartment(row._id)
          Message.success('删除部门成功')
          this.fetchTree()
        })
        .catch(() => {})
    }
  }
}
</script>

<style scoped>
.dept-icon {
  color: #2f6bef;
  margin-right: 8px;
}

.dept-name {
  font-weight: 500;
  color: #1f2d3d;
}

.danger-text {
  color: #f56c6c;
}
</style>
