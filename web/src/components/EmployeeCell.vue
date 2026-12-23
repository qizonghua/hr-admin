<template>
  <div class="employee-cell">
    <div class="avatar" :class="gender">{{ avatar }}</div>
    <div class="info">
      <div class="name">{{ name }}</div>
      <div v-if="sub" class="sub">{{ sub }}</div>
    </div>
  </div>
</template>

<script>
import { avatarText } from '@/utils/format'

export default {
  name: 'EmployeeCell',
  props: {
    name: { type: String, default: '' },
    gender: { type: String, default: 'male' },
    sub: { type: String, default: '' }
  },
  computed: {
    avatar() {
      return avatarText(this.name)
    }
  }
}
</script>
