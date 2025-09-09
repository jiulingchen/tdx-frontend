<template>
  <div class="market-selector">
    <label class="form-label">选择市场</label>
    <el-select 
      v-model="localQueryMarket" 
      class="market-select"
      placeholder="选择市场"
      @change="onMarketChange"
    >
      <el-option label="深市 (SZ)" value="SZ" />
      <el-option label="沪市 (SH)" value="SH" />
    </el-select>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  modelValue?: 'SH' | 'SZ'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: 'SH' | 'SZ'): void
  (e: 'change', value: 'SH' | 'SZ'): void
}>()

const localQueryMarket = ref<'SH' | 'SZ'>(props.modelValue || 'SZ')

// 监听props变化，同步到本地状态
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    localQueryMarket.value = newValue
  }
}, { immediate: true })

const onMarketChange = (value: string) => {
  const marketValue = value as 'SH' | 'SZ'
  emit('update:modelValue', marketValue)
  emit('change', marketValue)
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