<template>
  <div class="period-selector">
    <el-tabs 
      v-model="localKCategory" 
      class="kline-tabs" 
      @tab-change="onCategoryChange"
    >
      <el-tab-pane label="1分" name="1m" />
      <el-tab-pane label="5分" name="5m" />
      <el-tab-pane label="15分" name="15m" />
      <el-tab-pane label="30分" name="30m" />
      <el-tab-pane label="60分" name="60m" />
      <el-tab-pane label="日K" name="day" />
      <el-tab-pane label="周K" name="week" />
      <el-tab-pane label="月K" name="month" />
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  modelValue?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void
  (e: 'change', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void
}>()

const localKCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>(props.modelValue || 'day')

watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    localKCategory.value = newValue
  }
})

const onCategoryChange = (value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month') => {
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<style scoped>
.period-selector {
  margin-bottom: 20px;
}

.kline-tabs {
  margin-bottom: 20px;
}

.kline-tabs :deep(.el-tabs__item) {
  font-weight: 600;
  color: #606266;
  transition: all 0.3s ease;
}

.kline-tabs :deep(.el-tabs__item.is-active) {
  color: #409eff;
  font-weight: 700;
}

.kline-tabs :deep(.el-tabs__active-bar) {
  background-color: #409eff;
}

.kline-tabs :deep(.el-tabs__nav-wrap::after) {
  background-color: rgba(228, 231, 237, 0.8);
}
</style>