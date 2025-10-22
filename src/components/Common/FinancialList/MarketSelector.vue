<template>
  <el-select
    :model-value="modelValue"
    @update:model-value="onUpdate"
    size="small"
    class="market-selector"
  >
    <el-option label="沪市 (SH)" value="SH"></el-option>
    <el-option label="深市 (SZ)" value="SZ"></el-option>
  </el-select>
</template>

<script setup lang="ts">
// 移除未使用的props变量声明，直接使用defineProps
defineProps<{
  modelValue: 'SH' | 'SZ'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: 'SH' | 'SZ'): void
  (e: 'change', value: 'SH' | 'SZ'): void
}>()

const onUpdate = (value: 'SH' | 'SZ') => {
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<style scoped>
.market-selector {
  width: 120px;
}
</style>