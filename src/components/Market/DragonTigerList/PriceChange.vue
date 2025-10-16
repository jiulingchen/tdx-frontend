<template>
  <div class="price-change">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="3" animated />
    </div>
    
    <!-- 空状态 -->
    <div v-else-if="!priceChangeData || (!priceChangeData.priceChanges?.length && !priceChangeData.buyRankings?.length && !priceChangeData.sellRankings?.length)" class="empty-state">
      <el-empty description="暂无涨跌幅异动数据">
        <template #image>
          <el-icon class="empty-state-icon"><TrendCharts /></el-icon>
        </template>
        <template #description>
          <div class="empty-state-text">
            <p>该股票暂无涨跌幅异动相关信息</p>
            <p class="empty-subtitle">包括涨跌幅异动记录、买入金额排名、卖出金额排名等信息</p>
          </div>
        </template>
      </el-empty>
    </div>
    
    <!-- 数据展示 -->
    <div v-else class="price-change-content">
      <!-- 涨跌幅异动记录 -->
      <div v-if="priceChangeData.priceChanges?.length" class="table-container">
        <h4 class="table-title">涨跌幅异动记录</h4>
        <el-table 
          :data="paginatedPriceChanges" 
          stripe 
          size="small"
          class="price-change-table"
        >
          <el-table-column prop="date" label="日期" min-width="100" align="center" />
          <el-table-column prop="changeRatio" label="涨跌幅" min-width="100" align="center" />
          <el-table-column prop="changeAmount" label="涨跌额" min-width="120" align="center" />
          <el-table-column prop="volume" label="成交量" min-width="120" align="center" />
          <el-table-column prop="turnover" label="成交额" min-width="120" align="center" />
          <el-table-column prop="reason" label="异动原因" min-width="150" align="center" />
        </el-table>
        
        <!-- 分页器 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="priceChangePage"
            v-model:page-size="priceChangePageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="priceChangeTotal"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handlePriceChangeSizeChange"
            @current-change="handlePriceChangeCurrentChange"
          />
        </div>
      </div>

      <!-- 买入金额排名 -->
      <div v-if="priceChangeData.buyRankings?.length" class="table-container">
        <h4 class="table-title">买入金额排名前5名营业部</h4>
        <el-table 
          :data="paginatedBuyRankings" 
          stripe 
          size="small"
          class="price-change-table"
        >
          <el-table-column prop="brokerName" label="营业部名称" min-width="200" align="center" />
          <el-table-column prop="buyAmount" label="买入金额" min-width="120" align="center" />
          <el-table-column prop="sellAmount" label="卖出金额" min-width="120" align="center" />
          <el-table-column prop="netAmount" label="净额" min-width="120" align="center" />
        </el-table>
        
        <!-- 分页器 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="buyRankingPage"
            v-model:page-size="buyRankingPageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="buyRankingTotal"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleBuyRankingSizeChange"
            @current-change="handleBuyRankingCurrentChange"
          />
        </div>
      </div>

      <!-- 卖出金额排名 -->
      <div v-if="priceChangeData.sellRankings?.length" class="table-container">
        <h4 class="table-title">卖出金额排名前5名营业部</h4>
        <el-table 
          :data="paginatedSellRankings" 
          stripe 
          size="small"
          class="price-change-table"
        >
          <el-table-column prop="brokerName" label="营业部名称" min-width="200" align="center" />
          <el-table-column prop="buyAmount" label="买入金额" min-width="120" align="center" />
          <el-table-column prop="sellAmount" label="卖出金额" min-width="120" align="center" />
          <el-table-column prop="netAmount" label="净额" min-width="120" align="center" />
        </el-table>
        
        <!-- 分页器 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="sellRankingPage"
            v-model:page-size="sellRankingPageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="sellRankingTotal"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSellRankingSizeChange"
            @current-change="handleSellRankingCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElTable, ElTableColumn, ElSkeleton, ElEmpty, ElPagination, ElIcon } from 'element-plus'
import { TrendCharts } from '@element-plus/icons-vue'
import type { PriceChangeData } from '../../../modules/market/dragonTigerListParser'

interface Props {
  loading?: boolean
  priceChangeData?: PriceChangeData
}

const props = defineProps<Props>()

// 涨跌幅异动记录分页
const priceChangePage = ref(1)
const priceChangePageSize = ref(10)

// 买入排名分页
const buyRankingPage = ref(1)
const buyRankingPageSize = ref(10)

// 卖出排名分页
const sellRankingPage = ref(1)
const sellRankingPageSize = ref(10)

// 计算总记录数
const priceChangeTotal = computed(() => {
  return props.priceChangeData?.priceChanges?.length || 0
})

const buyRankingTotal = computed(() => {
  return props.priceChangeData?.buyRankings?.length || 0
})

const sellRankingTotal = computed(() => {
  return props.priceChangeData?.sellRankings?.length || 0
})

// 计算分页后的数据
const paginatedPriceChanges = computed(() => {
  if (!props.priceChangeData?.priceChanges) return []
  
  const start = (priceChangePage.value - 1) * priceChangePageSize.value
  const end = start + priceChangePageSize.value
  return props.priceChangeData.priceChanges.slice(start, end)
})

const paginatedBuyRankings = computed(() => {
  if (!props.priceChangeData?.buyRankings) return []
  
  const start = (buyRankingPage.value - 1) * buyRankingPageSize.value
  const end = start + buyRankingPageSize.value
  return props.priceChangeData.buyRankings.slice(start, end)
})

const paginatedSellRankings = computed(() => {
  if (!props.priceChangeData?.sellRankings) return []
  
  const start = (sellRankingPage.value - 1) * sellRankingPageSize.value
  const end = start + sellRankingPageSize.value
  return props.priceChangeData.sellRankings.slice(start, end)
})

// 分页事件处理
const handlePriceChangeSizeChange = (val: number) => {
  priceChangePageSize.value = val
  priceChangePage.value = 1
}

const handlePriceChangeCurrentChange = (val: number) => {
  priceChangePage.value = val
}

const handleBuyRankingSizeChange = (val: number) => {
  buyRankingPageSize.value = val
  buyRankingPage.value = 1
}

const handleBuyRankingCurrentChange = (val: number) => {
  buyRankingPage.value = val
}

const handleSellRankingSizeChange = (val: number) => {
  sellRankingPageSize.value = val
  sellRankingPage.value = 1
}

const handleSellRankingCurrentChange = (val: number) => {
  sellRankingPage.value = val
}
</script>

<style scoped>
.price-change {
  width: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.loading-container {
  padding: 20px;
  min-height: 200px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
  min-height: 400px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin: 0;
  box-sizing: border-box;
}

.empty-state-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 16px;
}

.empty-state-text {
  color: #606266;
  line-height: 1.6;
}

.empty-state-text p {
  margin: 8px 0;
  font-size: 14px;
}

.empty-subtitle {
  color: #909399;
  font-size: 12px;
}

.price-change-content {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  min-height: 100%;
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

.price-change-table {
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
  .price-change {
    padding: 12px;
  }
  
  .price-change-content {
    gap: 16px;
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