<template>
  <div class="page-card search-bar">
    <el-form :inline="true" size="small" @submit.native.prevent>
      <slot />
      <el-form-item class="search-actions">
        <el-button type="primary" icon="el-icon-search" @click="$emit('search')">查询</el-button>
        <el-button icon="el-icon-refresh" @click="$emit('reset')">重置</el-button>
        <slot name="actions" />
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  name: 'SearchBar'
}
</script>

<style scoped>
.search-bar {
  padding-bottom: 2px;
}

.search-bar .el-form-item {
  margin-bottom: 16px;
}

.search-bar .search-actions {
  margin-left: auto;
}
</style>
