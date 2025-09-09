<template>
  <div class="stock-search-input">
    <label class="form-label">股票代码/名称</label>
    <StockSelect 
      v-model="localQuerySymbol" 
      :market="market" 
      :placeholder="placeholder"
      class="stock-select"
      @select="onStockSelect"
      @change="onInputChange"
      @clear="onClear"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import StockSelect from '../../StockSelect.vue'

const props = withDefaults(defineProps<{
  modelValue?: string
  market?: 'SH' | 'SZ'
  placeholder?: string
}>(), {
  modelValue: '',
  market: 'SZ',
  placeholder: '输入股票代码或名称进行搜索'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'select', item: any): void
  (e: 'change', value: string): void
  (e: 'clear'): void
}>()

const localQuerySymbol = ref<string>(props.modelValue || '')

// 监听props变化，同步到本地状态
watch(() => props.modelValue, (newValue) => {
  if (newValue !== undefined) {
    localQuerySymbol.value = newValue || ''
  }
}, { immediate: true })

const onStockSelect = (item: any) => {
  if (item) {
    localQuerySymbol.value = item.symbol
    emit('update:modelValue', item.symbol)
  }
  emit('select', item)
}

const onInputChange = (value: string) => {
  emit('change', value)
}

const onClear = () => {
  localQuerySymbol.value = ''
  emit('update:modelValue', '')
  emit('clear')
}

// 监听本地状态变化，同步到父组件
watch(localQuerySymbol, (newValue) => {
  emit('update:modelValue', newValue || '')
})
</script>

<style scoped>
.stock-search-input {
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

.stock-select {
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .form-label {
    font-size: 13px;
  }
}
</style>