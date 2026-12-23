<template>
  <div class="page-container">
    <SearchBar @search="handleSearch" @reset="handleReset">
      <el-form-item label="关键字">
        <el-input
          v-model="query.keyword"
          placeholder="岗位名称 / 编码"
          clearable
          style="width: 200px"
          @keyup.enter.native="handleSearch"
        />
      </el-form-item>
      <el-form-item label="所属部门">
        <el-cascader
          v-model="query.department"
          :options="deptOptions"
          :props="cascaderProps"
          clearable
          placeholder="全部部门"
          style="width: 180px"
          @change="handleSearch"
        />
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
        <el-button v-permission="'position:create'" type="primary" icon="el-icon-plus" @click="openCreate">
          新增岗位
        </el-button>
      </template>
    </SearchBar>

    <div class="page-card">
      <div class="card-header">
        <h3>岗位列表<span class="sub">共 {{ total }} 个岗位</span></h3>
        <el-button icon="el-icon-refresh" circle @click="fetchList" />
      </div>

      <el-table v-loading="loading" :data="list" border size="small">
        <el-table-column prop="name" label="岗位名称" min-width="150">
          <template slot-scope="{ row }">
            <span class="position-name">{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="岗位编码" width="120" />
        <el-table-column label="所属部门" min-width="130">
          <template slot-scope="{ row }">{{ row.department ? row.department.name : '-' }}</template>
        </el-table-column>
        <el-table-column label="岗位类别" width="100">
          <template slot-scope="{ row }">{{ POSITION_CATEGORY[row.category] || '-' }}</template>
        </el-table-column>
        <el-table-column prop="level" label="职级" width="80" align="center" />
        <el-table-column label="编制人数" width="100" align="center">
          <template slot-scope="{ row }">{{ row.headcount }} 人</template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template slot-scope="{ row }">
            <StatusTag :value="row.status" :map="ENABLE_STATUS" />
          </template>
        </el-table-column>
        <el-table-column label="描述" min-width="180" show-overflow-tooltip>
          <template slot-scope="{ row }">{{ row.description || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template slot-scope="{ row }">
            <div class="table-actions">
              <el-button v-permission="'position:update'" type="text" size="mini" @click="openEdit(row)">
                编辑
              </el-button>
              <el-button
                v-permission="'position:delete'"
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

      <AppPagination
        :page.sync="query.page"
        :page-size.sync="query.pageSize"
        :total="total"
        @change="fetchList"
      />
    </div>

    <FormDialog
      :visible.sync="dialogVisible"
      :title="dialogMode === 'create' ? '新增岗位' : '编辑岗位'"
      width="600px"
      :loading="submitting"
      @confirm="submitForm"
      @close="resetForm"
    >
      <el-form ref="form" :model="form" :rules="rules" label-width="90px" size="small">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="岗位名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入岗位名称" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位编码" prop="code">
              <el-input v-model="form.code" placeholder="如 TECH-005" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属部门" prop="department">
              <el-cascader
                v-model="form.department"
                :options="deptOptions"
                :props="cascaderProps"
                placeholder="请选择部门"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位类别" prop="category">
              <el-select v-model="form.category" style="width: 100%">
                <el-option
                  v-for="(label, key) in POSITION_CATEGORY"
                  :key="key"
                  :label="label"
                  :value="key"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职级">
              <el-input v-model="form.level" placeholder="如 P3 / M2" maxlength="10" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="编制人数">
              <el-input-number
                v-model="form.headcount"
                :min="1"
                :max="999"
                controls-position="right"
                style="width: 100%"
              />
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
            <el-form-item label="岗位职责">
              <el-input
                v-model="form.description"
                type="textarea"
                :rows="3"
                maxlength="200"
                show-word-limit
                placeholder="选填"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </FormDialog>
  </div>
</template>

<script>
import { Message, MessageBox } from 'element-ui'
import SearchBar from '@/components/SearchBar.vue'
import AppPagination from '@/components/AppPagination.vue'
import FormDialog from '@/components/FormDialog.vue'
import StatusTag from '@/components/StatusTag.vue'
import {
  getPositionList,
  createPosition,
  updatePosition,
  deletePosition
} from '@/api/position'
import { getDepartmentTree } from '@/api/department'
import { toCascaderOptions, POSITION_CATEGORY, ENABLE_STATUS } from '@/utils/format'

function createEmptyForm() {
  return {
    _id: '',
    name: '',
    code: '',
    department: '',
    category: 'function',
    level: 'P2',
    headcount: 1,
    status: 'active',
    description: ''
  }
}

export default {
  name: 'Position',
  components: { SearchBar, AppPagination, FormDialog, StatusTag },
  data() {
    return {
      loading: false,
      submitting: false,
      list: [],
      total: 0,
      query: {
        page: 1,
        pageSize: 10,
        keyword: '',
        department: '',
        status: ''
      },
      deptOptions: [],
      cascaderProps: {
        value: 'value',
        label: 'label',
        children: 'children',
        checkStrictly: true,
        emitPath: false
      },
      dialogVisible: false,
      dialogMode: 'create',
      form: createEmptyForm(),
      rules: {
        name: [{ required: true, message: '请输入岗位名称', trigger: 'blur' }],
        code: [
          { required: true, message: '请输入岗位编码', trigger: 'blur' },
          { pattern: /^[A-Za-z0-9-]{2,20}$/, message: '编码为 2-20 位字母、数字或 -', trigger: 'blur' }
        ],
        department: [{ required: true, message: '请选择所属部门', trigger: 'change' }]
      },
      POSITION_CATEGORY,
      ENABLE_STATUS
    }
  },
  created() {
    this.fetchList()
    this.fetchDeptOptions()
  },
  methods: {
    async fetchList() {
      this.loading = true
      try {
        const data = await getPositionList({
          page: this.query.page,
          pageSize: this.query.pageSize,
          keyword: this.query.keyword,
          department: this.query.department || '',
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
    async fetchDeptOptions() {
      try {
        const tree = await getDepartmentTree()
        this.deptOptions = toCascaderOptions(tree)
      } catch (err) {
        this.deptOptions = []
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
        department: '',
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
        _id: row._id,
        name: row.name,
        code: row.code,
        department: row.department ? row.department._id : '',
        category: row.category,
        level: row.level,
        headcount: row.headcount,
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
            name: this.form.name,
            code: this.form.code,
            department: this.form.department || null,
            category: this.form.category,
            level: this.form.level,
            headcount: this.form.headcount,
            status: this.form.status,
            description: this.form.description
          }
          if (this.dialogMode === 'create') {
            await createPosition(payload)
            Message.success('新增岗位成功')
          } else {
            await updatePosition(this.form._id, payload)
            Message.success('更新岗位成功')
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
    handleDelete(row) {
      MessageBox.confirm(`确定删除岗位「${row.name}」吗？`, '删除确认', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          await deletePosition(row._id)
          Message.success('删除岗位成功')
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
.position-name {
  font-weight: 500;
  color: #1f2d3d;
}

.danger-text {
  color: #f56c6c;
}
</style>
