<template>
  <div class="stock-search">
    <el-input
      v-model="localKeyword"
      :placeholder="placeholder"
      clearable
      class="search-input"
      @keyup.enter="onSearch"
    >
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>
    <el-button size="small" type="primary" :loading="loading" @click="onSearch">
      <el-icon><Search /></el-icon>
      查询
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Search } from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  modelValue?: string
  placeholder?: string
  loading?: boolean
}>(), {
  modelValue: '',
  placeholder: '搜索股票代码或名称',
  loading: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'search', keyword: string): void
}>()

const localKeyword = ref<string>(props.modelValue || '')

watch(() => props.modelValue, (newValue) => {
  if (newValue !== undefined) {
    localKeyword.value = newValue
  }
})

watch(localKeyword, (newValue) => {
  emit('update:modelValue', newValue)
})

const onSearch = () => {
  emit('search', localKeyword.value)
}
</script>

<style scoped>
.stock-search {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  flex: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stock-search {
    width: 100%;
  }
  
  .search-input {
    flex: 1;
  }
}
</style>