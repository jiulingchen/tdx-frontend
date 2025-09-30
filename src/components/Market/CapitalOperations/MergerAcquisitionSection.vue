<template>
  <div class="merger-acquisition-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><DataAnalysis /></el-icon>
        <div class="header-content">
          <h3 class="header-title">收购兼并</h3>
          <span class="header-subtitle">Merger & Acquisition</span>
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
          description="暂无收购兼并数据"
        />
      </div>
      
      <div v-else class="table-container">
        <el-table
          :data="paginatedData"
          style="width: 100%"
          border
          class="merger-acquisition-table"
          stripe
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold', fontSize: '14px' }"
          :cell-style="{ padding: '16px 12px' }"
          table-layout="fixed"
          :row-class-name="getRowClassName"
        >
          <el-table-column
            prop="announcementDate"
            label="公告日期"
            width="140"
            header-align="center"
            align="center"
            sortable
            fixed="left"
          />
          <el-table-column
            prop="transactionAmount"
            label="交易金额(元)"
            width="180"
            header-align="center"
            align="right"
            sortable
          />
          <el-table-column
            prop="transactionOverview"
            label="交易概述"
            min-width="400"
            header-align="center"
            align="left"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="overview-content">
                <div class="overview-text" v-html="formatOverview(row.transactionOverview)"></div>
              </div>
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
import { DataAnalysis, ArrowDown } from '@element-plus/icons-vue'
import type { MergerAcquisitionItem } from '../../../modules/market/types/capitalOperationsTypes'

interface Props {
  data?: MergerAcquisitionItem[]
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

// 分页数据计算
const paginatedData = computed(() => {
  if (!props.data || props.data.length === 0) {
    return []
  }
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.data.slice(start, end)
})

// 格式化函数（仅保留交易概述的格式化）

const formatOverview = (overview: string) => {
  if (!overview || overview === '--') return '--'
  // 将换行符转换为HTML换行标签
  return overview.replace(/\n/g, '<br>')
}

// 分页事件处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 行样式类名
const getRowClassName = ({ rowIndex }: { rowIndex: number }) => {
  return rowIndex % 2 === 0 ? 'even-row' : 'odd-row'
}

// 监听数据变化，当没有数据时默认折叠
watch(() => props.data, (newData) => {
  if (!newData || newData.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { deep: true })

</script>

<style scoped>
.merger-acquisition-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
}

.merger-acquisition-section:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  border-radius: 8px 8px 0 0;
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
  transition: all 0.3s ease;
}

.header-icon:hover {
  background: #e1f5fe;
  transform: scale(1.1);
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
  padding: 40px 20px;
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
}

.table-container {
  flex: 1;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.merger-acquisition-table {
  border-radius: 6px;
  overflow: hidden;
}

.merger-acquisition-table :deep(.el-table__header) {
  background-color: #f5f7fa;
}

.merger-acquisition-table :deep(.el-table__row:hover) {
  background-color: #f0f9ff;
}

.merger-acquisition-table :deep(.el-table__row) {
  transition: background-color 0.3s ease;
}

.merger-acquisition-table :deep(.el-table__cell) {
  padding: 12px 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 表格优化样式 */
.merger-acquisition-table {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.merger-acquisition-table :deep(.el-table__header) {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.merger-acquisition-table :deep(.el-table__header th) {
  background: transparent !important;
  border-bottom: 2px solid #dee2e6;
  font-weight: 600;
  font-size: 14px;
  color: #495057;
  padding: 16px 12px;
}

.merger-acquisition-table :deep(.el-table__body) {
  background: #ffffff;
}

.merger-acquisition-table :deep(.el-table__row) {
  transition: all 0.3s ease;
}

.merger-acquisition-table :deep(.el-table__row:hover) {
  background: linear-gradient(135deg, #f8f9ff 0%, #e3f2fd 100%) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.merger-acquisition-table :deep(.el-table__row td) {
  border-bottom: 1px solid #f1f3f4;
  padding: 16px 12px;
  font-size: 13px;
  color: #495057;
}

.merger-acquisition-table :deep(.el-table__row--striped td) {
  background: #fafbfc;
}

.merger-acquisition-table :deep(.el-table__row--striped:hover td) {
  background: transparent !important;
}

/* 自定义单元格样式（仅保留交易概述样式） */

.overview-content {
  max-height: 120px;
  overflow-y: auto;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.overview-text {
  color: #495057;
  line-height: 1.7;
  font-size: 13px;
  word-break: break-word;
  text-align: justify;
}

/* 分页样式 */
.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px 0;
  margin-top: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.pagination-container :deep(.el-pagination) {
  --el-pagination-bg-color: #ffffff;
  --el-pagination-text-color: #495057;
  --el-pagination-border-radius: 6px;
}

.pagination-container :deep(.el-pagination .btn-next),
.pagination-container :deep(.el-pagination .btn-prev) {
  background: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  color: #495057;
}

.pagination-container :deep(.el-pagination .btn-next:hover),
.pagination-container :deep(.el-pagination .btn-prev:hover) {
  background: #e9ecef;
  color: #1976d2;
}

.pagination-container :deep(.el-pager li) {
  background: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  color: #495057;
  margin: 0 2px;
}

.pagination-container :deep(.el-pager li:hover) {
  background: #e9ecef;
  color: #1976d2;
}

.pagination-container :deep(.el-pager li.is-active) {
  background: #1976d2;
  color: #ffffff;
  border-color: #1976d2;
}

/* 行样式 */
.even-row {
  background: #ffffff;
}

.odd-row {
  background: #fafbfc;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .section-content {
    padding: 16px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .header-icon {
    width: 32px;
    height: 32px;
    font-size: 18px;
  }
  
  .merger-acquisition-table :deep(.el-table__header th) {
    padding: 12px 8px;
    font-size: 12px;
  }
  
  .merger-acquisition-table :deep(.el-table__row td) {
    padding: 12px 8px;
    font-size: 12px;
  }
  
  .date-cell, .amount-cell {
    padding: 6px;
  }
  
  .date-text, .amount-text {
    font-size: 12px;
  }
  
  .overview-content {
    max-height: 80px;
    padding: 6px;
  }
  
  .overview-text {
    font-size: 12px;
    line-height: 1.5;
  }
  
  .pagination-container {
    padding: 16px 0;
  }
  
  .pagination-container :deep(.el-pagination) {
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .merger-acquisition-table :deep(.el-table__header th) {
    padding: 8px 4px;
    font-size: 11px;
  }
  
  .merger-acquisition-table :deep(.el-table__row td) {
    padding: 8px 4px;
    font-size: 11px;
  }
  
  .date-cell, .amount-cell {
    padding: 4px;
  }
  
  .date-text, .amount-text {
    font-size: 11px;
  }
  
  .overview-content {
    max-height: 60px;
    padding: 4px;
  }
  
  .overview-text {
    font-size: 11px;
    line-height: 1.4;
  }
}
</style>