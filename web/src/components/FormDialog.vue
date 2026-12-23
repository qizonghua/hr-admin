<template>
  <el-dialog
    :visible="visible"
    :title="title"
    :width="width"
    :close-on-click-modal="false"
    :close-on-press-escape="!loading"
    :show-close="!loading"
    append-to-body
    @close="handleClose"
  >
    <div class="form-dialog-body">
      <slot />
    </div>
    <template slot="footer">
      <el-button :disabled="loading" @click="handleClose">{{ cancelText }}</el-button>
      <el-button type="primary" :loading="loading" @click="$emit('confirm')">
        {{ confirmText }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
export default {
  name: 'FormDialog',
  props: {
    visible: { type: Boolean, default: false },
    title: { type: String, default: '' },
    width: { type: String, default: '640px' },
    loading: { type: Boolean, default: false },
    confirmText: { type: String, default: '确定' },
    cancelText: { type: String, default: '取消' }
  },
  methods: {
    handleClose() {
      if (this.loading) return
      this.$emit('update:visible', false)
      this.$emit('close')
    }
  }
}
</script>

<style scoped>
.form-dialog-body {
  padding: 4px 6px 0;
}
</style>
