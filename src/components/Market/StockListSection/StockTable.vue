<template>
  <el-table 
    :data="items" 
    size="small" 
    height="360" 
    v-loading="loading"
    class="stock-table"
    :header-cell-style="{ background: '#f5f7fa', fontWeight: 'bold' }"
    :row-class-name="tableRowClassName"
  >
    <el-table-column prop="symbol" label="代码" width="120" sortable>
      <template #default="scope">
        <span class="stock-code">{{ scope.row.symbol }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="name" label="名称" min-width="160" sortable>
      <template #default="scope">
        <span class="stock-name">{{ scope.row.name }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="market" label="市场" width="100" sortable>
      <template #default="scope">
        <el-tag :type="scope.row.market === 'SH' ? 'success' : 'warning'" size="small">
          {{ scope.row.market === 'SH' ? '沪市' : '深市' }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="120" fixed="right">
      <template #default="scope">
        <el-button size="small" type="primary" @click="() => onViewDetails(scope.row)">查看</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
const props = defineProps<{
  items?: any[]
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'view-details', stock: any): void
}>()

const tableRowClassName = (row: any) => {
  return row.rowIndex % 2 === 0 ? 'even-row' : 'odd-row'
}

const onViewDetails = (stock: any) => {
  emit('view-details', stock)
}
</script>

<style scoped>
.stock-table {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.stock-code {
  font-weight: 700;
  color: #409eff;
  font-size: 15px;
}

.stock-name {
  font-weight: 600;
  color: #303133;
  font-size: 15px;
}

.even-row {
  background-color: #fafafa;
}

.odd-row {
  background-color: #ffffff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stock-code,
  .stock-name {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .stock-code,
  .stock-name {
    font-size: 13px;
  }
}
</style>