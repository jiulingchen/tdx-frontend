<template>
  <el-select
    v-model="model"
    size="large"
    class="market-selector"
    @change="handleChange"
  >
    <el-option label="沪市 (SH)" value="SH"></el-option>
    <el-option label="深市 (SZ)" value="SZ"></el-option>
  </el-select>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue?: 'SH' | 'SZ'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: 'SH' | 'SZ'): void
  (e: 'change', value: 'SH' | 'SZ'): void
}>()

const model = computed({
  get: () => props.modelValue || 'SH',
  set: (value) => emit('update:modelValue', value as 'SH' | 'SZ')
})

const handleChange = (value: string) => {
  emit('change', value as 'SH' | 'SZ')
}
</script>

<style scoped>
.market-selector {
  width: 100%;
  min-width: 80px;
}
</style>