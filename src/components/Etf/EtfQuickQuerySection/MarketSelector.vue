<template>
  <div class="market-selector">
    <label class="form-label">选择市场</label>
    <el-select
      v-model="localMarket"
      class="market-select"
      placeholder="选择市场"
      @change="onMarketChange"
    >
      <el-option label="沪市 (SH)" value="SH"></el-option>
      <el-option label="深市 (SZ)" value="SZ"></el-option>
    </el-select>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  modelValue?: 'SH' | 'SZ'
}>(), {
  modelValue: 'SH'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: 'SH' | 'SZ'): void
  (e: 'change', value: 'SH' | 'SZ'): void
}>()

// 本地响应式状态
const localMarket = ref(props.modelValue)

// 监听props变化
watch(() => props.modelValue, (newVal) => {
  localMarket.value = newVal || 'SH'
}, { immediate: true })

// 方法
const onMarketChange = (value: string) => {
  localMarket.value = value as 'SH' | 'SZ'
  emit('update:modelValue', value as 'SH' | 'SZ')
  emit('change', value as 'SH' | 'SZ')
}
</script>

<style scoped>
.market-selector {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 180px;
}

.form-label {
  font-weight: 600;
  color: #667eea;
  font-size: 14px;
  letter-spacing: 0.3px;
}

.market-select {
  width: 100%;
}

.market-select :deep(.el-input__inner) {
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
}

.market-select :deep(.el-input__inner:hover) {
  border-color: #409eff;
}

.market-select :deep(.el-input__inner:focus) {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .market-selector {
    min-width: auto;
  }

  .form-label {
    font-size: 13px;
  }
}
</style>