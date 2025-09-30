<template>
  <div class="funding-source-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><DataAnalysis /></el-icon>
        <div class="header-content">
          <h3 class="header-title">募集资金来源</h3>
          <span class="header-subtitle">Funding Source</span>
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
          description="暂无募集资金来源数据"
        />
      </div>
      
      <div v-else class="table-container">
        <el-table
          :data="paginatedData"
          style="width: 100%"
          border
          class="funding-source-table"
          stripe
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '12px 8px' }"
          table-layout="fixed"
        >
          <el-table-column
            prop="date"
            label="公告日期"
            min-width="120"
            header-align="center"
            align="center"
            sortable
          />
          <el-table-column
            prop="sourceType"
            label="资金来源类别"
            min-width="140"
            header-align="center"
            align="center"
          >
            <template #default="{ row }">
              <el-tag 
                :type="getSourceTypeTagType(row.sourceType)"
                size="small"
              >
                {{ row.sourceType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            prop="issueStartDate"
            label="发行起始日"
            min-width="120"
            header-align="center"
            align="center"
          />
          <el-table-column
            prop="issuePrice"
            label="发行价(元)"
            min-width="120"
            header-align="center"
            align="right"
            sortable
          >
            <template #default="{ row }">
              <span class="price-text">{{ row.issuePrice }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="amount"
            label="实际募集资金净额(元)"
            min-width="180"
            header-align="center"
            align="right"
            sortable
          >
            <template #default="{ row }">
              <span class="amount-text">{{ row.amount }}</span>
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
import { ElIcon, ElSkeleton, ElEmpty, ElTable, ElTableColumn, ElTag, ElPagination } from 'element-plus'
import { DataAnalysis, ArrowDown } from '@element-plus/icons-vue'
import type { FundingSourceItem } from '../../../modules/market/types/capitalOperationsTypes'

interface Props {
  data?: FundingSourceItem[]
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
watch(() => props.data, () => {
  currentPage.value = 1
}, { deep: true })

// 监听数据变化，当没有数据时默认折叠
watch(() => props.data, (newData) => {
  if (!newData || newData.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { deep: true })


// 根据来源类型返回标签类型
const getSourceTypeTagType = (sourceType: string) => {
  if (sourceType.includes('优先股')) {
    return 'success'
  } else if (sourceType.includes('增发')) {
    return 'primary'
  } else if (sourceType.includes('配股')) {
    return 'warning'
  } else {
    return 'info'
  }
}
</script>

<style scoped>
.funding-source-section {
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

.funding-source-table {
  border-radius: 6px;
  overflow: hidden;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.funding-source-table :deep(.el-table__header) {
  background-color: #f5f7fa;
}

.funding-source-table :deep(.el-table__row:hover) {
  background-color: #f0f9ff;
}

.funding-source-table :deep(.el-table__body-wrapper) {
  flex: 1;
  overflow-y: auto;
}

.funding-source-table :deep(.el-table) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.funding-source-table :deep(.el-table__header-wrapper) {
  flex-shrink: 0;
}

.amount-text {
  font-weight: 600;
  color: #409eff;
}

.price-text {
  font-weight: 500;
  color: #67c23a;
}

.funding-source-table :deep(.el-table__cell) {
  padding: 12px 8px;
  border-bottom: 1px solid #f0f0f0;
}

.funding-source-table :deep(.el-tag) {
  font-weight: 500;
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
  
  .funding-source-table :deep(.el-table__cell) {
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
  
  .header-title {
    font-size: 16px;
  }
  
  .header-icon {
    width: 32px;
    height: 32px;
    font-size: 18px;
  }
  
  .funding-source-table :deep(.el-table__cell) {
    padding: 6px 4px;
    font-size: 12px;
  }
  
  .funding-source-table :deep(.el-tag) {
    font-size: 10px;
    padding: 2px 6px;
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
  
  .funding-source-table :deep(.el-table__cell) {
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
