<template>
  <div class="etf-search-input">
    <label class="form-label">ETF代码/名称</label>
    <EtfSelect
      v-model="localQuerySymbol"
      :market="market"
      :placeholder="placeholder"
      class="etf-select"
      @select="onEtfSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import EtfSelect from '../EtfSelect.vue'
import type { EtfItem } from '@/modules/etf/EtfSelect'

const props = withDefaults(defineProps<{
  modelValue?: string
  market?: 'SH' | 'SZ'
  placeholder?: string
}>(), {
  modelValue: '',
  market: 'SH',
  placeholder: '输入ETF代码或名称进行搜索'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'select', item: EtfItem | null): void
  (e: 'change', value: string): void
  (e: 'clear'): void
}>()

// 本地响应式状态
const localQuerySymbol = ref(props.modelValue || '')

// 监听props变化
watch(() => props.modelValue, (newVal) => {
  const value = typeof newVal === 'string' ? newVal : '';
  localQuerySymbol.value = value || ''
}, { immediate: true })

// 监听本地状态变化，同步到父组件
watch(localQuerySymbol, (newValue) => {
  emit('update:modelValue', newValue || '')
})

// 处理ETF选择
const onEtfSelect = (item: EtfItem | null) => {
  if (item) {
    localQuerySymbol.value = item.symbol
    emit('update:modelValue', item.symbol)
    emit('change', item.symbol)
  } else {
    localQuerySymbol.value = ''
    emit('update:modelValue', '')
    emit('clear')
  }
  emit('select', item)
}
</script>

<style scoped>
.etf-search-input {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.form-label {
  font-weight: 600;
  color: #667eea;
  font-size: 14px;
  letter-spacing: 0.3px;
}

.etf-select {
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .form-label {
    font-size: 13px;
  }
}
</style>