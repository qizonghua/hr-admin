<template>
  <div class="stat-card">
    <div class="stat-icon" :style="{ background: background }">
      <i :class="icon" />
    </div>
    <div class="stat-info">
      <div class="stat-label">{{ title }}</div>
      <div class="stat-value">
        {{ value }}<span v-if="unit" class="unit">{{ unit }}</span>
      </div>
      <div v-if="hint" class="stat-hint">{{ hint }}</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StatCard',
  props: {
    title: { type: String, default: '' },
    value: { type: [Number, String], default: 0 },
    icon: { type: String, default: 'el-icon-s-data' },
    background: { type: String, default: 'linear-gradient(135deg, #4b8dff, #2f6bef)' },
    unit: { type: String, default: '' },
    hint: { type: String, default: '' }
  }
}
</script>

<style scoped>
.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 21, 41, 0.1);
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 24px;
  flex-shrink: 0;
}

.stat-label {
  font-size: 13px;
  color: #909399;
}

.stat-value {
  font-size: 26px;
  font-weight: 600;
  color: #1f2d3d;
  line-height: 1.3;
  margin-top: 2px;
}

.stat-value .unit {
  font-size: 12px;
  font-weight: 400;
  color: #909399;
  margin-left: 4px;
}

.stat-hint {
  font-size: 12px;
  color: #b0b3b8;
  margin-top: 2px;
}
</style>
