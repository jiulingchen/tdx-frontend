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
import StockSelect from '@/components/StockSelect.vue'
import { useStockSearchInput } from '@/modules/market/QuickQuerySection/stockSearchInput'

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

const {
  localQuerySymbol,
  onStockSelect,
  onInputChange,
  onClear
} = useStockSearchInput(props, emit)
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
  color: #409eff;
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
