<template>
  <div class="page-container" v-loading="loading">
    <div class="welcome-card">
      <div>
        <h2>{{ greeting }}，{{ displayName }}</h2>
        <p>今天是 {{ today }}，祝您工作顺利</p>
      </div>
      <div class="welcome-actions">
        <el-button
          v-permission="'employee:create'"
          type="primary"
          icon="el-icon-plus"
          @click="$router.push('/employees')"
        >
          新增员工
        </el-button>
        <el-button icon="el-icon-office-building" @click="$router.push('/departments')">
          查看组织架构
        </el-button>
      </div>
    </div>

    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="12" :md="6" class="stat-col">
        <StatCard
          title="员工总数"
          :value="summary.employee.total"
          unit="人"
          icon="el-icon-user-solid"
          :hint="`在职 ${activeCount} 人`"
        />
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" class="stat-col">
        <StatCard
          title="正式员工"
          :value="summary.employee.regular"
          unit="人"
          icon="el-icon-medal"
          background="linear-gradient(135deg, #36c78f, #20a86f)"
          :hint="`占比 ${regularRate}%`"
        />
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" class="stat-col">
        <StatCard
          title="试用期员工"
          :value="summary.employee.probation"
          unit="人"
          icon="el-icon-time"
          background="linear-gradient(135deg, #ffb347, #f59e0b)"
          hint="待转正跟进"
        />
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" class="stat-col">
        <StatCard
          title="部门 / 岗位"
          :value="`${summary.departmentCount} / ${summary.positionCount}`"
          icon="el-icon-office-building"
          background="linear-gradient(135deg, #8f7bff, #6d5dfc)"
          :hint="`系统角色 ${summary.roleCount} 个`"
        />
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :xs="24" :md="14">
        <div class="page-card">
          <div class="card-header">
            <h3>员工部门分布</h3>
            <span class="sub">共 {{ deptRows.length }} 个部门</span>
          </div>
          <div v-if="deptRows.length" class="dept-list">
            <div v-for="(item, index) in deptRows" :key="item.id" class="dept-item">
              <span class="rank" :class="`rank-${index + 1}`">{{ index + 1 }}</span>
              <span class="dept-name" :title="item.name">{{ item.name }}</span>
              <div class="bar">
                <div class="bar-inner" :style="{ width: item.percent + '%' }" />
              </div>
              <span class="dept-count">{{ item.count }} 人</span>
            </div>
          </div>
          <div v-else class="empty-block">暂无部门数据</div>
        </div>
      </el-col>

      <el-col :xs="24" :md="10">
        <div class="page-card">
          <div class="card-header">
            <h3>人员构成</h3>
          </div>
          <div class="rate-list">
            <div v-for="item in statusRates" :key="item.label" class="rate-item">
              <span class="rate-label">{{ item.label }}</span>
              <div class="bar">
                <div class="bar-inner" :style="{ width: item.percent + '%', background: item.color }" />
              </div>
              <span class="rate-value">{{ item.count }} 人</span>
            </div>
          </div>
          <el-divider />
          <div class="gender-box">
            <div class="gender-item">
              <span class="gender-value male">{{ summary.genderDistribution.male }}</span>
              <span class="gender-label">男员工</span>
            </div>
            <div class="gender-item">
              <span class="gender-value female">{{ summary.genderDistribution.female }}</span>
              <span class="gender-label">女员工</span>
            </div>
          </div>
        </div>

        <div class="page-card quick-links">
          <div class="card-header">
            <h3>快捷入口</h3>
          </div>
          <div class="link-grid">
            <div class="link-item" @click="$router.push('/employees')">
              <i class="el-icon-user" />员工档案
            </div>
            <div class="link-item" @click="$router.push('/departments')">
              <i class="el-icon-office-building" />组织架构
            </div>
            <div class="link-item" @click="$router.push('/positions')">
              <i class="el-icon-suitcase" />岗位编制
            </div>
            <div class="link-item" @click="$router.push('/system/roles')">
              <i class="el-icon-lock" />权限配置
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <div class="page-card">
      <div class="card-header">
        <h3>最近入职员工</h3>
        <el-button type="text" @click="$router.push('/employees')">查看全部</el-button>
      </div>
      <el-table :data="summary.recentEmployees" size="small">
        <el-table-column label="员工" min-width="180">
          <template slot-scope="{ row }">
            <EmployeeCell :name="row.name" :gender="row.gender" :sub="row.empNo" />
          </template>
        </el-table-column>
        <el-table-column label="部门" min-width="120">
          <template slot-scope="{ row }">{{ row.department ? row.department.name : '-' }}</template>
        </el-table-column>
        <el-table-column label="岗位" min-width="130">
          <template slot-scope="{ row }">{{ row.position ? row.position.name : '-' }}</template>
        </el-table-column>
        <el-table-column label="入职日期" width="120">
          <template slot-scope="{ row }">{{ formatDate(row.hireDate) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template slot-scope="{ row }">
            <StatusTag :value="row.employmentStatus" :map="EMPLOYMENT_STATUS" />
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import StatCard from '@/components/StatCard.vue'
import EmployeeCell from '@/components/EmployeeCell.vue'
import StatusTag from '@/components/StatusTag.vue'
import { getDashboardSummary } from '@/api/dashboard'
import { formatDate, EMPLOYMENT_STATUS } from '@/utils/format'

const EMPTY_SUMMARY = {
  employee: { total: 0, probation: 0, regular: 0, resigned: 0 },
  departmentCount: 0,
  positionCount: 0,
  roleCount: 0,
  departmentDistribution: [],
  genderDistribution: { male: 0, female: 0 },
  recentEmployees: []
}

export default {
  name: 'Dashboard',
  components: { StatCard, EmployeeCell, StatusTag },
  data() {
    return {
      loading: false,
      EMPLOYMENT_STATUS,
      summary: JSON.parse(JSON.stringify(EMPTY_SUMMARY))
    }
  },
  computed: {
    displayName() {
      return this.$store.getters['user/displayName']
    },
    greeting() {
      const hour = new Date().getHours()
      if (hour < 6) return '夜深了'
      if (hour < 12) return '上午好'
      if (hour < 14) return '中午好'
      if (hour < 18) return '下午好'
      return '晚上好'
    },
    today() {
      const date = new Date()
      const week = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()]
      return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日 星期${week}`
    },
    activeCount() {
      return this.summary.employee.total - this.summary.employee.resigned
    },
    regularRate() {
      if (!this.summary.employee.total) return 0
      return Math.round((this.summary.employee.regular / this.summary.employee.total) * 100)
    },
    deptRows() {
      const list = this.summary.departmentDistribution || []
      const max = Math.max(...list.map((item) => item.count), 1)
      return list.map((item) => ({
        ...item,
        percent: Math.max(Math.round((item.count / max) * 100), item.count ? 8 : 0)
      }))
    },
    statusRates() {
      const { total, regular, probation, resigned } = this.summary.employee
      const rate = (value) => (total ? Math.round((value / total) * 100) : 0)
      return [
        { label: '正式员工', count: regular, percent: rate(regular), color: '#36c78f' },
        { label: '试用期', count: probation, percent: rate(probation), color: '#f5a623' },
        { label: '已离职', count: resigned, percent: rate(resigned), color: '#a6adb9' }
      ]
    }
  },
  created() {
    this.fetchSummary()
  },
  methods: {
    formatDate,
    async fetchSummary() {
      this.loading = true
      try {
        const data = await getDashboardSummary()
        this.summary = data
      } catch (err) {
        // 错误已统一提示
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.welcome-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 24px 26px;
  border-radius: 10px;
  color: #fff;
  background: linear-gradient(120deg, #2f6bef 0%, #1d4ed8 55%, #153fb0 100%);
  box-shadow: 0 8px 22px rgba(47, 107, 239, 0.25);
}

.welcome-card h2 {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 600;
}

.welcome-card p {
  margin: 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.78);
}

.welcome-actions .el-button {
  border: none;
}

.stat-row {
  margin-top: 16px;
}

.stat-col {
  margin-bottom: 16px;
}

.content-row .page-card {
  margin-top: 0;
}

.dept-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 4px;
}

.dept-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rank {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: #eef1f6;
  color: #7b8794;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rank-1 {
  background: #fff1e0;
  color: #e8890c;
}

.rank-2 {
  background: #eef3ff;
  color: #2f6bef;
}

.rank-3 {
  background: #e9f9f1;
  color: #1f9d63;
}

.dept-name {
  width: 96px;
  font-size: 13px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bar {
  flex: 1;
  height: 8px;
  background: #f0f2f5;
  border-radius: 4px;
  overflow: hidden;
}

.bar-inner {
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, #6ea0ff, #2f6bef);
  transition: width 0.5s ease;
}

.dept-count {
  width: 52px;
  text-align: right;
  font-size: 12px;
  color: #606266;
}

.rate-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 4px;
}

.rate-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rate-label {
  width: 60px;
  font-size: 13px;
  color: #606266;
}

.rate-value {
  width: 52px;
  text-align: right;
  font-size: 12px;
  color: #909399;
}

.gender-box {
  display: flex;
}

.gender-item {
  flex: 1;
  text-align: center;
}

.gender-item + .gender-item {
  border-left: 1px solid #ebeef5;
}

.gender-value {
  display: block;
  font-size: 24px;
  font-weight: 600;
}

.gender-value.male {
  color: #2f6bef;
}

.gender-value.female {
  color: #f06292;
}

.gender-label {
  font-size: 12px;
  color: #909399;
}

.quick-links {
  margin-top: 16px;
}

.link-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.link-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  background: #f7f9fc;
  color: #5a6577;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.link-item i {
  color: #2f6bef;
}

.link-item:hover {
  background: #eef3ff;
  color: #2f6bef;
}
</style>
