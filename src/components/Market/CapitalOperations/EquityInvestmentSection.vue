<template>
  <div class="equity-investment-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><Star /></el-icon>
        <div class="header-content">
          <h3 class="header-title">股权投资</h3>
          <span class="header-subtitle">Equity Investment</span>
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
          description="暂无股权投资数据"
        />
      </div>
      
      <div v-else class="table-container">
        <el-table
          :data="paginatedData"
          style="width: 100%"
          border
          class="equity-investment-table"
          stripe
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold', fontSize: '14px' }"
          :cell-style="{ padding: '12px 8px' }"
          table-layout="fixed"
        >
          <el-table-column
            prop="endDate"
            label="截止日期"
            min-width="120"
            header-align="center"
            align="center"
            sortable
          >
            <template #default="{ row }">
              <span class="date-text">{{ formatDate(row.endDate) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="targetCompanyName"
            label="所持对象名称"
            min-width="200"
            header-align="center"
            align="left"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="company-name-cell">
                <span class="company-name-text">{{ row.targetCompanyName || '--' }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="initialInvestmentAmount"
            label="初始投资金额(元)"
            min-width="180"
            header-align="center"
            align="right"
            sortable
          >
            <template #default="{ row }">
              <span class="amount-text">{{ formatAmount(row.initialInvestmentAmount) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="initialShareCount"
            label="期初股份数(股)"
            min-width="150"
            header-align="center"
            align="right"
          >
            <template #default="{ row }">
              <span class="share-count-text">{{ formatShareCount(row.initialShareCount) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="endBookValue"
            label="期末账面价值(元)"
            min-width="180"
            header-align="center"
            align="right"
            sortable
          >
            <template #default="{ row }">
              <span class="amount-text">{{ formatAmount(row.endBookValue) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="endShareCount"
            label="期末持股数(股)"
            min-width="150"
            header-align="center"
            align="right"
          >
            <template #default="{ row }">
              <span class="share-count-text">{{ formatShareCount(row.endShareCount) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="reportPeriodProfitLoss"
            label="报告期投资损益(元)"
            min-width="180"
            header-align="center"
            align="right"
            sortable
          >
            <template #default="{ row }">
              <span class="profit-loss-text" :class="getProfitLossClass(row.reportPeriodProfitLoss)">
                {{ formatAmount(row.reportPeriodProfitLoss) }}
              </span>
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
import { Star, ArrowDown } from '@element-plus/icons-vue'
import type { EquityInvestmentItem } from '../../../modules/market/types/capitalOperationsTypes'

interface Props {
  data?: EquityInvestmentItem[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  loading: false
})


// 分页相关状态
const currentPage = ref(1)
const pageSize = ref(10)

// 折叠状态
const isCollapsed = ref(false)

// 分页数据计算
const paginatedData = computed(() => {
  if (!props.data || props.data.length === 0) {
    return []
  }
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.data.slice(start, end)
})

// 格式化函数
const formatDate = (date: string) => {
  if (!date || date === '--') return '--'
  return date
}

const formatAmount = (amount: string) => {
  if (!amount || amount === '--') return '--'
  return amount
}

const formatShareCount = (count: string) => {
  if (!count || count === '--') return '--'
  return count
}

const getProfitLossClass = (profitLoss: string) => {
  if (!profitLoss || profitLoss === '--') return ''
  const value = parseFloat(profitLoss.replace(/[^\d.-]/g, ''))
  if (value > 0) return 'profit'
  if (value < 0) return 'loss'
  return ''
}

// 分页事件处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化
watch(() => props.data, (newData) => {
  currentPage.value = 1 // 数据变化时重置到第一页
  
  // 当没有数据时默认折叠
  if (!newData || newData.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { deep: true })

</script>

<style scoped>
.equity-investment-section {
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
}

.table-container {
  flex: 1;
}

.equity-investment-table {
  border-radius: 6px;
  overflow: hidden;
}

.equity-investment-table :deep(.el-table__header) {
  background-color: #f5f7fa;
}

.equity-investment-table :deep(.el-table__row:hover) {
  background-color: #f0f9ff;
}

/* 数据样式 */
.date-text {
  font-size: 13px;
  color: #606266;
}

.company-name-text {
  font-size: 13px;
  color: #303133;
  font-weight: 500;
}

.amount-text {
  font-size: 13px;
  color: #606266;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.share-count-text {
  font-size: 13px;
  color: #606266;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.profit-loss-text.profit {
  color: #67c23a;
  font-weight: 600;
}

.profit-loss-text.loss {
  color: #f56c6c;
  font-weight: 600;
}

.profit-loss-text {
  font-size: 13px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.company-name-cell {
  display: flex;
  align-items: center;
}

/* 分页组件样式 */
.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px 0;
  border-top: 1px solid #e0e0e0;
  background: #fafafa;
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
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .section-content {
    padding: 16px;
  }
  
  .pagination-container {
    padding: 16px 0;
  }
  
  .pagination-container :deep(.el-pagination) {
    --el-pagination-font-size: 12px;
  }
}
</style>
