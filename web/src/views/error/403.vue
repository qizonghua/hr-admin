<template>
  <div class="error-page">
    <div class="code">403</div>
    <h2>没有访问权限</h2>
    <p>当前账号无权访问该页面，请联系管理员分配权限</p>
    <el-button type="primary" @click="$router.replace('/dashboard')">返回工作台</el-button>
  </div>
</template>

<script>
export default {
  name: 'Forbidden'
}
</script>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
  text-align: center;
}

.code {
  font-size: 96px;
  font-weight: 700;
  color: #c0c4cc;
  line-height: 1;
}

h2 {
  margin: 16px 0 8px;
  color: #303133;
}

p {
  color: #909399;
  margin: 0 0 24px;
  font-size: 14px;
}
</style>
