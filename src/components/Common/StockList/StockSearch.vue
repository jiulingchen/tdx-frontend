<template>
  <el-input
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    size="small"
    :placeholder="placeholder"
    clearable
    class="stock-search"
    @clear="onClear"
    @keyup.enter="onSearch"
    :disabled="loading"
  >
    <template #suffix>
      <el-icon v-if="loading" class="is-loading"><Loading /></el-icon>
      <el-icon v-else><Search /></el-icon>
    </template>
  </el-input>
</template>

<script setup lang="ts">
import { Loading, Search } from '@element-plus/icons-vue'

defineProps<{
  modelValue: string
  placeholder?: string
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'search'): void
  (e: 'clear'): void
}>()

const onSearch = () => {
  emit('search')
}

const onClear = () => {
  emit('clear')
}
</script>

<style scoped>
.stock-search {
  width: 220px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stock-search {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .stock-search {
    width: 100%;
  }
}
</style>