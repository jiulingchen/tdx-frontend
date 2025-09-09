<template>
  <el-select v-model="localMarket" class="market-select" placeholder="选择市场" @change="onChange">
    <el-option label="深市 (SZ)" value="SZ" />
    <el-option label="沪市 (SH)" value="SH" />
  </el-select>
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

const localMarket = ref<'SH' | 'SZ'>(props.modelValue || 'SZ')

watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    localMarket.value = newValue
  }
})

const onChange = (value: 'SH' | 'SZ') => {
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<style scoped>
.market-select {
  width: 220px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .market-select {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .market-select {
    width: 100%;
  }
}
</style>