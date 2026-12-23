<template>
  <el-tag :type="config.type" size="mini" effect="light" disable-transitions>
    {{ config.text }}
  </el-tag>
</template>

<script>
export default {
  name: 'StatusTag',
  props: {
    value: { type: String, default: '' },
    map: { type: Object, default: () => ({}) }
  },
  computed: {
    config() {
      return this.map[this.value] || { text: this.value || '-', type: 'info' }
    }
  }
}
</script>
