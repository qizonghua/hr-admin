<template>
  <div class="pagination-wrap">
    <el-pagination
      background
      :current-page="page"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handlePageChange"
    />
  </div>
</template>

<script>
export default {
  name: 'AppPagination',
  props: {
    page: { type: Number, default: 1 },
    pageSize: { type: Number, default: 10 },
    total: { type: Number, default: 0 },
    pageSizes: { type: Array, default: () => [10, 20, 50, 100] }
  },
  methods: {
    handleSizeChange(size) {
      this.$emit('update:pageSize', size)
      this.$emit('update:page', 1)
      this.$emit('change')
    },
    handlePageChange(page) {
      this.$emit('update:page', page)
      this.$emit('change')
    }
  }
}
</script>
