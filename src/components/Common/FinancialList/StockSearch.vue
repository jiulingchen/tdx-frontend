<template>
  <el-input
    :model-value="modelValue"
    @update:model-value="onUpdate"
    :placeholder="placeholder"
    :loading="loading"
    size="small"
    clearable
    class="stock-search"
    @clear="onClear"
    @keyup.enter="onSearch"
  >
    <template #suffix>
      <el-icon v-if="!loading"><Search /></el-icon>
      <el-icon v-else class="is-loading"><Loading /></el-icon>
    </template>
  </el-input>
</template>

<script setup lang="ts">
import { Search, Loading } from '@element-plus/icons-vue'

const props = defineProps<{
  modelValue: string
  placeholder?: string
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'search'): void
  (e: 'clear'): void
}>()

const onUpdate = (value: string) => {
  emit('update:modelValue', value)
}

const onSearch = () => {
  emit('search')
}

const onClear = () => {
  emit('clear')
}
</script>

<style scoped>
.stock-search {
  width: 200px;
}
</style>