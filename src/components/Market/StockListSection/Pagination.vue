<template>
  <div class="pagination-container">
    <el-pagination
      background
      layout="prev, pager, next, sizes, jumper"
      :total="total"
      :page-size="pageSize"
      :current-page="page"
      @current-change="onPageChange"
      @size-change="onSizeChange"
      :page-sizes="[50,100,200,500]"
      class="stock-pagination"
    />
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  page?: number
  pageSize?: number
  total?: number
}>(), {
  page: 1,
  pageSize: 100,
  total: 0
})

const emit = defineEmits<{
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
}>()

const onPageChange = (page: number) => {
  emit('page-change', page)
}

const onSizeChange = (size: number) => {
  emit('size-change', size)
}
</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding: 16px 0;
  border-top: 1px solid rgba(228, 231, 237, 0.8);
}

.stock-pagination {
  padding: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .pagination-container {
    justify-content: center;
  }
}
</style>