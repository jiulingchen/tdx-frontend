<template>
  <div class="fund-flow">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="3" animated />
    </div>
    
    <!-- 空状态 -->
    <div v-else-if="!fundFlowData || !fundFlowData.records?.length" class="empty-state">
      <el-empty description="暂无资金流向数据" />
    </div>
    
    <!-- 数据展示 -->
    <div v-else class="fund-flow-content">
      <div class="table-container">
        <h4 class="table-title">资金流向数据</h4>
        <el-table 
          :data="paginatedRecords" 
          stripe 
          size="small"
          class="fund-flow-table"
        >
          <el-table-column prop="date" label="日期" min-width="100" align="center" />
          <el-table-column prop="mainNetAmount" label="主力净额" min-width="120" align="center" />
          <el-table-column prop="mainNetRatio" label="净占比(%)" min-width="100" align="center" />
          <el-table-column prop="superLargeNetAmount" label="超大单净买入" min-width="140" align="center" />
          <el-table-column prop="superLargeNetRatio" label="净占比(%)" min-width="100" align="center" />
          <el-table-column prop="largeNetAmount" label="大单净买入" min-width="120" align="center" />
          <el-table-column prop="largeNetRatio" label="净占比(%)" min-width="100" align="center" />
        </el-table>
        
        <!-- 分页器 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="totalRecords"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElTable, ElTableColumn, ElSkeleton, ElEmpty, ElPagination } from 'element-plus'
import type { FundFlowData } from '../../../modules/market/dragonTigerListParser'

interface Props {
  loading?: boolean
  fundFlowData?: FundFlowData
}

const props = defineProps<Props>()

// 分页相关状态
const currentPage = ref(1)
const pageSize = ref(10)

// 计算总记录数
const totalRecords = computed(() => {
  return props.fundFlowData?.records?.length || 0
})

// 计算分页后的数据
const paginatedRecords = computed(() => {
  if (!props.fundFlowData?.records) return []
  
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.fundFlowData.records.slice(start, end)
})

// 分页事件处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1 // 重置到第一页
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}
</script>

<style scoped>
.fund-flow {
  width: 100%;
  padding: 20px;
  box-sizing: border-box;
}

.loading-container {
  padding: 20px;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
}

.fund-flow-content {
  width: 100%;
  box-sizing: border-box;
}

.table-container {
  width: 100%;
  max-width: 100%;
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
  padding: 20px;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #409eff;
  text-align: left;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.fund-flow-table {
  width: 100%;
  max-width: 100%;
}

/* 表格样式优化 */
:deep(.el-table) {
  border: none;
  width: 100% !important;
  max-width: 100% !important;
}

:deep(.el-table__body-wrapper) {
  overflow-x: auto;
}

:deep(.el-table__header) {
  background: #f5f7fa;
}

:deep(.el-table__header th) {
  background: #f5f7fa;
  color: #606266;
  font-weight: 600;
  font-size: 14px;
  text-align: center;
  border-bottom: 1px solid #e4e7ed;
  padding: 12px 8px;
}

:deep(.el-table__header th:first-child) {
  border-top-left-radius: 0;
}

:deep(.el-table__header th:last-child) {
  border-top-right-radius: 0;
}

:deep(.el-table td) {
  padding: 12px 8px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 13px;
  color: #606266;
  text-align: center;
}

:deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
  background: #fafafa;
}

:deep(.el-table__row:hover td) {
  background: #f5f7fa;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .fund-flow {
    padding: 12px;
  }
  
  :deep(.el-table__header th) {
    font-size: 12px;
    padding: 8px 4px;
  }
  
  :deep(.el-table td) {
    font-size: 12px;
    padding: 8px 4px;
  }
}
</style>