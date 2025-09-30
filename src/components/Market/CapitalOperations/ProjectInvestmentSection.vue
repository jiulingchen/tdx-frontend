<template>
  <div class="project-investment-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-content">
          <h3 class="header-title">项目投资</h3>
          <span class="header-subtitle">Project Investment</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div class="section-content" v-show="!isCollapsed">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="!data || data.length === 0" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无项目投资数据"
        />
      </div>
      
      <div v-else class="table-container">
        <el-table
          :data="paginatedData"
          style="width: 100%"
          border
          class="project-investment-table"
          stripe
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold', fontSize: '14px' }"
          :cell-style="{ padding: '12px 8px' }"
          table-layout="fixed"
          :row-class-name="getRowClassName"
        >
          <el-table-column
            prop="projectName"
            label="项目名称"
            min-width="250"
            header-align="center"
            align="left"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="project-name-cell">
                <span class="project-name-text">{{ row.projectName }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="date"
            label="公告日期"
            min-width="120"
            header-align="center"
            align="center"
            sortable
          >
            <template #default="{ row }">
              <span class="date-text">{{ formatDate(row.date) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="investmentAmount"
            label="计划投入资金(元)"
            min-width="180"
            header-align="center"
            align="right"
            sortable
          >
            <template #default="{ row }">
              <span class="amount-text">{{ formatAmount(row.investmentAmount) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="constructionPeriod"
            label="建设期(月)"
            min-width="120"
            header-align="center"
            align="center"
          >
            <template #default="{ row }">
              <span class="period-text">{{ row.constructionPeriod || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="averageProfitRate"
            label="平均投资利润率(%)"
            min-width="180"
            header-align="center"
            align="right"
          >
            <template #default="{ row }">
              <span class="profit-rate-text">{{ row.averageProfitRate || '--' }}</span>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页组件 -->
        <div v-if="data && data.length > 0" class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[5, 10, 20, 50]"
            :total="data.length"
            layout="total, sizes, prev, pager, next, jumper"
            background
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTable, ElTableColumn, ElPagination } from 'element-plus'
import { TrendCharts, ArrowDown } from '@element-plus/icons-vue'
import type { ProjectInvestmentItem } from '../../../modules/market/types/capitalOperationsTypes'

interface Props {
  data?: ProjectInvestmentItem[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  loading: false
})

// 折叠状态 - 初始时根据数据状态决定是否折叠
const isCollapsed = ref(!props.data || props.data.length === 0)

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}


// 分页相关状态
const currentPage = ref(1)
const pageSize = ref(10)

// 计算分页后的数据
const paginatedData = computed(() => {
  if (!props.data || props.data.length === 0) {
    return []
  }
  
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.data.slice(start, end)
})

// 分页事件处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1 // 重置到第一页
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 监听数据变化，重置分页
watch(() => props.data, (newData) => {
  currentPage.value = 1
  
  if (!newData || newData.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { deep: true })

// 监听loading状态变化

// 行样式函数
const getRowClassName = ({ rowIndex }: { rowIndex: number }) => {
  return rowIndex % 2 === 0 ? 'even-row' : 'odd-row'
}

// 格式化金额显示
const formatAmount = (amount: string) => {
  if (!amount || amount === '--') return '--'
  return amount
}

// 格式化日期显示
const formatDate = (date: string) => {
  if (!date || date === '--') return '--'
  return date
}
</script>

<style scoped>
.project-investment-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #f0f9ff;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.2s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.loading-container,
.empty-container {
  padding: 20px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-content {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0; /* 允许flex子项收缩 */
}

.table-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0; /* 允许flex子项收缩 */
  overflow: hidden;
}

.project-investment-table {
  border-radius: 6px;
  overflow: hidden;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.project-investment-table :deep(.el-table__header) {
  background-color: #f5f7fa;
}

.project-investment-table :deep(.el-table__row:hover) {
  background-color: #f0f9ff;
}

.project-investment-table :deep(.even-row) {
  background-color: #fafafa;
}

.project-investment-table :deep(.odd-row) {
  background-color: #ffffff;
}

.project-investment-table :deep(.even-row:hover),
.project-investment-table :deep(.odd-row:hover) {
  background-color: #f0f9ff !important;
}

.project-investment-table :deep(.el-table__body-wrapper) {
  flex: 1;
  overflow-y: auto;
}

.project-investment-table :deep(.el-table) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.project-investment-table :deep(.el-table__header-wrapper) {
  flex-shrink: 0;
}

.project-name-cell {
  display: flex;
  align-items: center;
}

.project-name-text {
  font-weight: 500;
  color: #333;
  line-height: 1.4;
  word-break: break-word;
}

.date-text {
  font-weight: 500;
  color: #606266;
  font-size: 13px;
}

.amount-text {
  font-weight: 600;
  color: #409eff;
  font-size: 14px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.period-text {
  font-weight: 500;
  color: #909399;
  font-size: 13px;
}

.profit-rate-text {
  font-weight: 500;
  color: #67c23a;
  font-size: 14px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

/* 分页组件样式 */
.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px 0;
  border-top: 1px solid #f0f0f0;
  background-color: #fafafa;
  margin-top: auto;
  flex-shrink: 0;
}

.pagination-container :deep(.el-pagination) {
  --el-pagination-font-size: 14px;
}

.pagination-container :deep(.el-pagination .el-pager li) {
  min-width: 32px;
  height: 32px;
  line-height: 32px;
}

.pagination-container :deep(.el-pagination .btn-prev),
.pagination-container :deep(.el-pagination .btn-next) {
  min-width: 32px;
  height: 32px;
  line-height: 32px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .section-content {
    padding: 16px;
  }
  
  .project-investment-table :deep(.el-table__cell) {
    padding: 8px 6px;
  }
}

@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .section-content {
    padding: 12px;
  }
  
  .project-investment-table :deep(.el-table__cell) {
    padding: 6px 4px;
    font-size: 12px;
  }
  
  .pagination-container {
    padding: 12px 0;
  }
  
  .pagination-container :deep(.el-pagination) {
    --el-pagination-font-size: 12px;
  }
  
  .pagination-container :deep(.el-pagination .el-pager li) {
    min-width: 28px;
    height: 28px;
    line-height: 28px;
  }
  
  .pagination-container :deep(.el-pagination .btn-prev),
  .pagination-container :deep(.el-pagination .btn-next) {
    min-width: 28px;
    height: 28px;
    line-height: 28px;
  }
}

@media (max-width: 480px) {
  .section-content {
    padding: 8px;
  }
  
  .project-investment-table :deep(.el-table__cell) {
    padding: 4px 2px;
    font-size: 11px;
  }
  
  .pagination-container {
    padding: 8px 0;
  }
  
  .pagination-container :deep(.el-pagination) {
    --el-pagination-font-size: 11px;
  }
  
  .pagination-container :deep(.el-pagination .el-pager li) {
    min-width: 24px;
    height: 24px;
    line-height: 24px;
  }
  
  .pagination-container :deep(.el-pagination .btn-prev),
  .pagination-container :deep(.el-pagination .btn-next) {
    min-width: 24px;
    height: 24px;
    line-height: 24px;
  }
}
</style>
