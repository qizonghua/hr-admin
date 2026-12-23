<template>
  <div class="page-container">
    <SearchBar @search="handleSearch" @reset="handleReset">
      <el-form-item label="关键字">
        <el-input
          v-model="query.keyword"
          placeholder="姓名 / 工号 / 手机号"
          clearable
          style="width: 200px"
          @keyup.enter.native="handleSearch"
        />
      </el-form-item>
      <el-form-item label="部门">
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
      <el-form-item label="在职状态">
        <el-select
          v-model="query.employmentStatus"
          placeholder="全部状态"
          clearable
          style="width: 130px"
          @change="handleSearch"
        >
          <el-option
            v-for="(item, key) in EMPLOYMENT_STATUS"
            :key="key"
            :label="item.text"
            :value="key"
          />
        </el-select>
      </el-form-item>
      <template slot="actions">
        <el-button v-permission="'employee:create'" type="primary" icon="el-icon-plus" @click="openCreate">
          新增员工
        </el-button>
      </template>
    </SearchBar>

    <div class="page-card">
      <div class="card-header">
        <h3>员工列表<span class="sub">共 {{ total }} 人</span></h3>
        <el-button icon="el-icon-refresh" circle @click="fetchList" />
      </div>

      <el-table v-loading="loading" :data="list" border size="small">
        <el-table-column prop="empNo" label="工号" width="100" />
        <el-table-column label="员工" min-width="170">
          <template slot-scope="{ row }">
            <EmployeeCell :name="row.name" :gender="row.gender" />
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column label="部门" min-width="120">
          <template slot-scope="{ row }">{{ row.department ? row.department.name : '-' }}</template>
        </el-table-column>
        <el-table-column label="岗位" min-width="140">
          <template slot-scope="{ row }">{{ row.position ? row.position.name : '-' }}</template>
        </el-table-column>
        <el-table-column label="入职日期" width="115">
          <template slot-scope="{ row }">{{ formatDate(row.hireDate) }}</template>
        </el-table-column>
        <el-table-column label="学历" width="90">
          <template slot-scope="{ row }">{{ EDUCATION[row.education] || '-' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template slot-scope="{ row }">
            <StatusTag :value="row.employmentStatus" :map="EMPLOYMENT_STATUS" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="190" fixed="right">
          <template slot-scope="{ row }">
            <div class="table-actions">
              <el-button type="text" size="mini" @click="openDetail(row)">查看</el-button>
              <el-button
                v-permission="'employee:update'"
                type="text"
                size="mini"
                @click="openEdit(row)"
              >
                编辑
              </el-button>
              <el-button
                v-permission="'employee:delete'"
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
      :title="dialogMode === 'create' ? '新增员工' : '编辑员工'"
      width="760px"
      :loading="submitting"
      @confirm="submitForm"
      @close="resetForm"
    >
      <el-form ref="form" :model="form" :rules="rules" label-width="90px" size="small">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入员工姓名" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工号" prop="empNo">
              <el-input v-model="form.empNo" placeholder="如 1019" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender">
                <el-radio label="male">男</el-radio>
                <el-radio label="female">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份证号" prop="idCard">
              <el-input v-model="form.idCard" placeholder="请输入身份证号（选填）" maxlength="18" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门" prop="department">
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
            <el-form-item label="岗位" prop="position">
              <el-select v-model="form.position" placeholder="请选择岗位" style="width: 100%">
                <el-option
                  v-for="item in positionOptions"
                  :key="item._id"
                  :label="item.name"
                  :value="item._id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入职日期" prop="hireDate">
              <el-date-picker
                v-model="form.hireDate"
                type="date"
                value-format="yyyy-MM-dd"
                placeholder="选择入职日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出生日期" prop="birthDate">
              <el-date-picker
                v-model="form.birthDate"
                type="date"
                value-format="yyyy-MM-dd"
                placeholder="选择出生日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="在职状态" prop="employmentStatus">
              <el-select v-model="form.employmentStatus" style="width: 100%">
                <el-option
                  v-for="(item, key) in EMPLOYMENT_STATUS"
                  :key="key"
                  :label="item.text"
                  :value="key"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学历" prop="education">
              <el-select v-model="form.education" style="width: 100%">
                <el-option
                  v-for="(label, key) in EDUCATION"
                  :key="key"
                  :label="label"
                  :value="key"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="住址" prop="address">
              <el-input v-model="form.address" placeholder="请输入现居地址" maxlength="80" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="紧急联系人">
              <el-input v-model="form.emergencyContact.name" placeholder="姓名" maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人电话">
              <el-input v-model="form.emergencyContact.phone" placeholder="手机号" maxlength="11" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="选填" maxlength="200" show-word-limit />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </FormDialog>

    <el-drawer :visible.sync="detailVisible" title="员工详情" size="480px">
      <div v-if="detail" class="detail-body">
        <div class="detail-header">
          <EmployeeCell :name="detail.name" :gender="detail.gender" :sub="detail.empNo" />
          <StatusTag :value="detail.employmentStatus" :map="EMPLOYMENT_STATUS" />
        </div>
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="所属部门">
            {{ detail.department ? detail.department.name : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="岗位">
            {{ detail.position ? detail.position.name : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="性别">
            {{ GENDER[detail.gender] || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="手机号">{{ detail.phone }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ detail.email || '-' }}</el-descriptions-item>
          <el-descriptions-item label="身份证号">{{ detail.idCard || '-' }}</el-descriptions-item>
          <el-descriptions-item label="出生日期">{{ formatDate(detail.birthDate) }}</el-descriptions-item>
          <el-descriptions-item label="入职日期">{{ formatDate(detail.hireDate) }}</el-descriptions-item>
          <el-descriptions-item label="学历">
            {{ EDUCATION[detail.education] || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="现居住址">{{ detail.address || '-' }}</el-descriptions-item>
          <el-descriptions-item label="紧急联系人">
            {{ (detail.emergencyContact && detail.emergencyContact.name) || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="联系人电话">
            {{ (detail.emergencyContact && detail.emergencyContact.phone) || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="备注">{{ detail.remark || '-' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatDateTime(detail.createdAt) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import { Message, MessageBox } from 'element-ui'
import SearchBar from '@/components/SearchBar.vue'
import AppPagination from '@/components/AppPagination.vue'
import FormDialog from '@/components/FormDialog.vue'
import EmployeeCell from '@/components/EmployeeCell.vue'
import StatusTag from '@/components/StatusTag.vue'
import {
  getEmployeeList,
  getEmployeeDetail,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from '@/api/employee'
import { getDepartmentTree } from '@/api/department'
import { getPositionOptions } from '@/api/position'
import {
  formatDate,
  formatDateTime,
  toCascaderOptions,
  EMPLOYMENT_STATUS,
  EDUCATION,
  GENDER
} from '@/utils/format'

function createEmptyForm() {
  return {
    _id: '',
    empNo: '',
    name: '',
    gender: 'male',
    birthDate: '',
    idCard: '',
    phone: '',
    email: '',
    department: '',
    position: '',
    hireDate: formatDate(new Date()),
    employmentStatus: 'probation',
    education: 'bachelor',
    address: '',
    emergencyContact: { name: '', phone: '' },
    remark: ''
  }
}

export default {
  name: 'Employee',
  components: { SearchBar, AppPagination, FormDialog, EmployeeCell, StatusTag },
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
        employmentStatus: ''
      },
      deptOptions: [],
      positionOptions: [],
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
        name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
        empNo: [
          { required: true, message: '请输入工号', trigger: 'blur' },
          { pattern: /^[A-Za-z0-9-]{2,20}$/, message: '工号为 2-20 位字母、数字或 -', trigger: 'blur' }
        ],
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
        ],
        email: [{ type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }],
        department: [{ required: true, message: '请选择部门', trigger: 'change' }],
        position: [{ required: true, message: '请选择岗位', trigger: 'change' }],
        hireDate: [{ required: true, message: '请选择入职日期', trigger: 'change' }]
      },
      detailVisible: false,
      detail: null,
      EMPLOYMENT_STATUS,
      EDUCATION,
      GENDER
    }
  },
  created() {
    this.fetchList()
    this.fetchDeptOptions()
    this.fetchPositions()
  },
  methods: {
    formatDate,
    formatDateTime,
    async fetchList() {
      this.loading = true
      try {
        const data = await getEmployeeList({
          page: this.query.page,
          pageSize: this.query.pageSize,
          keyword: this.query.keyword,
          department: this.query.department || '',
          employmentStatus: this.query.employmentStatus || ''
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
    async fetchPositions() {
      try {
        this.positionOptions = await getPositionOptions()
      } catch (err) {
        this.positionOptions = []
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
        employmentStatus: ''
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
    async openEdit(row) {
      try {
        const detail = await getEmployeeDetail(row._id)
        this.dialogMode = 'edit'
        this.form = {
          _id: detail._id,
          empNo: detail.empNo,
          name: detail.name,
          gender: detail.gender,
          birthDate: detail.birthDate ? formatDate(detail.birthDate) : '',
          idCard: detail.idCard || '',
          phone: detail.phone,
          email: detail.email || '',
          department: detail.department ? detail.department._id : '',
          position: detail.position ? detail.position._id : '',
          hireDate: detail.hireDate ? formatDate(detail.hireDate) : '',
          employmentStatus: detail.employmentStatus,
          education: detail.education,
          address: detail.address || '',
          emergencyContact: {
            name: (detail.emergencyContact && detail.emergencyContact.name) || '',
            phone: (detail.emergencyContact && detail.emergencyContact.phone) || ''
          },
          remark: detail.remark || ''
        }
        this.dialogVisible = true
      } catch (err) {
        // 错误已统一提示
      }
    },
    async openDetail(row) {
      try {
        this.detail = await getEmployeeDetail(row._id)
        this.detailVisible = true
      } catch (err) {
        // 错误已统一提示
      }
    },
    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        this.submitting = true
        try {
          const payload = { ...this.form }
          delete payload._id
          if (this.dialogMode === 'create') {
            await createEmployee(payload)
            Message.success('新增员工成功')
          } else {
            await updateEmployee(this.form._id, payload)
            Message.success('更新员工信息成功')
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
      MessageBox.confirm(`确定删除员工「${row.name}」吗？删除后不可恢复。`, '删除确认', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          await deleteEmployee(row._id)
          Message.success('删除员工成功')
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
.danger-text {
  color: #f56c6c;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 4px 18px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 18px;
}

.detail-body {
  padding: 0 4px 20px;
}

.detail-body ::v-deep .el-descriptions-item__label {
  width: 100px;
  background: #fafafa;
}
</style>
