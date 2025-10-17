<template>
  <el-select
    v-model="model"
    size="large"
    class="market-selector"
    @change="handleChange"
  >
    <el-option label="全部市场" value="ALL"></el-option>
    <el-option label="沪市 (SH)" value="SH"></el-option>
    <el-option label="深市 (SZ)" value="SZ"></el-option>
  </el-select>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue?: 'SH' | 'SZ' | 'ALL'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: 'SH' | 'SZ' | 'ALL'): void
  (e: 'change', value: 'SH' | 'SZ' | 'ALL'): void
}>()

const model = computed({
  get: () => props.modelValue || 'SH',
  set: (value) => emit('update:modelValue', value as 'SH' | 'SZ' | 'ALL')
})

const handleChange = (value: string) => {
  emit('change', value as 'SH' | 'SZ' | 'ALL')
}
</script>

<style scoped>
.market-selector {
  width: 100%;
  min-width: 80px;
}
</style>
