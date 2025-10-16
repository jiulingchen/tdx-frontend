<template>
  <div class="block-trade">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="3" animated />
    </div>
    
    <!-- 空状态 -->
    <div v-else-if="!blockTradeData || (!blockTradeData.blockTrades?.length && !blockTradeData.blockTradeStats?.length)" class="empty-state">
      <el-empty description="暂无大宗交易数据" />
    </div>
    
    <!-- 数据展示 -->
    <div v-else class="block-trade-content">
      <!-- 大宗交易记录 -->
      <div v-if="blockTradeData.blockTrades?.length" class="table-container">
        <h4 class="table-title">大宗交易记录</h4>
        <el-table 
          :data="paginatedBlockTrades" 
          stripe 
          size="small"
          class="block-trade-table"
        >
          <el-table-column prop="date" label="日期" min-width="100" align="center" />
          <el-table-column prop="price" label="成交价格" min-width="120" align="center" />
          <el-table-column prop="volume" label="成交数量" min-width="120" align="center" />
          <el-table-column prop="amount" label="成交金额" min-width="120" align="center" />
          <el-table-column prop="buyer" label="买方" min-width="200" align="center">
            <template #default="{ row }">
              <div class="broker-info" :title="row.buyer">
                {{ formatBrokerName(row.buyer) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="seller" label="卖方" min-width="200" align="center">
            <template #default="{ row }">
              <div class="broker-info" :title="row.seller">
                {{ formatBrokerName(row.seller) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="discountRatio" label="折价率" min-width="100" align="center" />
        </el-table>
        
        <!-- 分页器 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="blockTradePage"
            v-model:page-size="blockTradePageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="blockTradeTotal"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleBlockTradeSizeChange"
            @current-change="handleBlockTradeCurrentChange"
          />
        </div>
      </div>

      <!-- 大宗交易统计 -->
      <div v-if="blockTradeData.blockTradeStats?.length" class="table-container">
        <h4 class="table-title">大宗交易统计</h4>
        <el-table 
          :data="paginatedBlockTradeStats" 
          stripe 
          size="small"
          class="block-trade-table"
        >
          <el-table-column prop="date" label="日期" min-width="100" align="center" />
          <el-table-column prop="totalVolume" label="总成交量" min-width="120" align="center" />
          <el-table-column prop="totalAmount" label="总成交金额" min-width="140" align="center" />
          <el-table-column prop="avgPrice" label="平均价格" min-width="120" align="center" />
          <el-table-column prop="avgDiscountRatio" label="平均折价率" min-width="120" align="center" />
        </el-table>
        
        <!-- 分页器 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="blockTradeStatsPage"
            v-model:page-size="blockTradeStatsPageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="blockTradeStatsTotal"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleBlockTradeStatsSizeChange"
            @current-change="handleBlockTradeStatsCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElTable, ElTableColumn, ElSkeleton, ElEmpty, ElPagination } from 'element-plus'
import type { BlockTradeData } from '../../../modules/market/dragonTigerListParser'

interface Props {
  loading?: boolean
  blockTradeData?: BlockTradeData
}

const props = defineProps<Props>()

// 大宗交易记录分页
const blockTradePage = ref(1)
const blockTradePageSize = ref(10)

// 大宗交易统计分页
const blockTradeStatsPage = ref(1)
const blockTradeStatsPageSize = ref(10)

// 计算总记录数
const blockTradeTotal = computed(() => {
  return props.blockTradeData?.blockTrades?.length || 0
})

const blockTradeStatsTotal = computed(() => {
  return props.blockTradeData?.blockTradeStats?.length || 0
})

// 计算分页后的数据
const paginatedBlockTrades = computed(() => {
  if (!props.blockTradeData?.blockTrades) return []
  
  const start = (blockTradePage.value - 1) * blockTradePageSize.value
  const end = start + blockTradePageSize.value
  return props.blockTradeData.blockTrades.slice(start, end)
})

const paginatedBlockTradeStats = computed(() => {
  if (!props.blockTradeData?.blockTradeStats) return []
  
  const start = (blockTradeStatsPage.value - 1) * blockTradeStatsPageSize.value
  const end = start + blockTradeStatsPageSize.value
  return props.blockTradeData.blockTradeStats.slice(start, end)
})

// 分页事件处理
const handleBlockTradeSizeChange = (val: number) => {
  blockTradePageSize.value = val
  blockTradePage.value = 1
}

const handleBlockTradeCurrentChange = (val: number) => {
  blockTradePage.value = val
}

const handleBlockTradeStatsSizeChange = (val: number) => {
  blockTradeStatsPageSize.value = val
  blockTradeStatsPage.value = 1
}

const handleBlockTradeStatsCurrentChange = (val: number) => {
  blockTradeStatsPage.value = val
}

// 格式化营业部名称
const formatBrokerName = (name: string): string => {
  if (!name) return ''
  
  // 清理多余的空格和换行
  let formatted = name
    .replace(/[\r\n\t]+/g, ' ')  // 替换换行符为空格
    .replace(/\s+/g, ' ')        // 合并多个空格为单个空格
    .trim()                      // 去除首尾空格
  
  // 进一步清理：去除不必要的空格
  formatted = formatted
    .replace(/\s*股份有限公司\s*/g, '股份有限公司')
    .replace(/\s*有限公司\s*/g, '有限公司')
    .replace(/\s*证券营业部\s*/g, '证券营业部')
    .replace(/\s*分公司\s*/g, '分公司')
    .replace(/\s*营业部\s*/g, '营业部')
    .replace(/\s*证券\s*/g, '证券')
    .replace(/\s+/g, ' ')        // 再次合并多余空格
    .trim()
  
  // 如果名称过长，进行智能换行
  if (formatted.length > 20) {
    // 在合适的位置插入换行
    formatted = formatted
      .replace(/(股份有限公司|有限公司|证券营业部|分公司)/g, '$1\n')
      .replace(/\n\s+/g, '\n')
      .trim()
  }
  
  return formatted
}
</script>

<style scoped>
.block-trade {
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

.block-trade-content {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.block-trade-table {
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
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
  background: #fafafa;
}

:deep(.el-table__row:hover td) {
  background: #f5f7fa;
}

/* 营业部信息样式 */
.broker-info {
  line-height: 1.4;
  word-break: break-all;
  white-space: pre-line;
  text-align: left;
  padding: 4px 8px;
  background: #f8f9fa;
  border-radius: 4px;
  border: 1px solid #e9ecef;
  font-size: 12px;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  letter-spacing: 0.5px;
}

.broker-info:hover {
  background: #e9ecef;
  border-color: #dee2e6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .block-trade {
    padding: 12px;
  }
  
  .block-trade-content {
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
  
  .broker-info {
    font-size: 11px;
    max-width: 150px;
    padding: 3px 6px;
  }
}
</style>