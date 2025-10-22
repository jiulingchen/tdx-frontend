<template>
  <div class="pagination-container">
    <el-pagination
      v-model:current-page="localPage"
      v-model:page-size="localPageSize"
      :total="total"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="onSizeChange"
      @current-change="onPageChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  page?: number
  pageSize?: number
  total?: number
}>(), {
  page: 1,
  pageSize: 10,
  total: 0
})

const emit = defineEmits<{
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
}>()

const localPage = ref(props.page)
const localPageSize = ref(props.pageSize)

watch(() => props.page, (newVal) => {
  localPage.value = newVal
})

watch(() => props.pageSize, (newVal) => {
  localPageSize.value = newVal
})

const onPageChange = (page: number) => {
  localPage.value = page
  emit('page-change', page)
}

const onSizeChange = (size: number) => {
  localPageSize.value = size
  emit('size-change', size)
}
</script>

<style scoped>
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .pagination-container {
    margin-top: 16px;
  }
  
  :deep(.el-pagination__sizes) {
    display: none;
  }
}

@media (max-width: 480px) {
  .pagination-container {
    margin-top: 12px;
  }
  
  :deep(.el-pagination__jump) {
    display: none;
  }
}
</style>