<template>
  <div class="cb-search-input">
    <label class="form-label">可转债代码/名称</label>
    <CbSelect
      v-model="localQuerySymbol"
      :market="market"
      :placeholder="placeholder"
      class="cb-select"
      @select="onCbSelect"
      @change="onInputChange"
      @clear="onClear"
    />
  </div>
</template>

<script setup lang="ts">
import CbSelect from '../../CbSelect.vue'
import { useCbSearchInput } from '../../../modules/cb/CbSearchInput'

const props = withDefaults(defineProps<{
  modelValue?: string
  market?: 'SH' | 'SZ' | 'ALL'
  placeholder?: string
}>(), {
  modelValue: '',
  market: 'SH',
  placeholder: '输入可转债代码或名称进行搜索'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'select', item: any): void
  (e: 'change', value: string): void
  (e: 'clear'): void
}>()

const {
  localQuerySymbol,
  onCbSelect,
  onInputChange,
  onClear
} = useCbSearchInput(props, emit)
</script>

<style scoped>
.cb-search-input {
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

.cb-select {
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .form-label {
    font-size: 13px;
  }
}
</style>