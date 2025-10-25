<template>
  <el-table
    :data="items || []"
    size="small"
    height="360"
    v-loading="loading"
    class="financial-table"
    :header-cell-style="{ background: '#f5f7fa', fontWeight: 'bold' }"
    :row-class-name="tableRowClassName"
  >
    <el-table-column prop="symbol" label="代码" width="120" sortable>
      <template #default="{ row }">
        <span class="financial-code">{{ row.symbol }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="name" label="名称" min-width="160" sortable>
      <template #default="{ row }">
        <span class="financial-name">{{ row.name }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="lastPrice" label="价格" width="100" sortable>
      <template #default="{ row }">
        <span :class="getPriceChangeClass(row.change)">{{ formatPrice(row.lastPrice) }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="changePercent" label="涨跌幅" width="100" sortable>
      <template #default="{ row }">
        <span :class="getPriceChangeClass(row.change)">{{ formatChangePercent(row.changePercent) }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="market" label="市场" width="100" sortable>
      <template #default="{ row }">
        <el-tag :type="getMarketTagType(row.market)" size="small">
          {{ getMarketDisplayName(row.market) }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="120" fixed="right">
      <template #default="{ row }">
        <el-button size="small" type="primary" @click="() => onViewDetails(row)">查看</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import { useFinancialTable } from './useFinancialTable'
import type { FinancialItem } from './types'

const props = defineProps<{
  items?: FinancialItem[]
  loading?: boolean
  type?: 'stock' | 'cb' | 'etf'
}>()

const emit = defineEmits<{
  (e: 'view-details', item: FinancialItem): void
}>()

const {
  tableRowClassName,
  onViewDetails,
  getMarketTagType,
  getMarketDisplayName,
  getPriceChangeClass,
  formatPrice,
  formatChangePercent
} = useFinancialTable(props, emit)
</script>

<style scoped>
.financial-table {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.financial-code {
  font-weight: 700;
  color: #409eff;
  font-size: 15px;
}

.financial-name {
  font-weight: 600;
  color: #303133;
  font-size: 15px;
}

.up {
  color: #f56c6c;
}

.down {
  color: #409eff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .financial-code,
  .financial-name {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .financial-code,
  .financial-name {
    font-size: 13px;
  }
}
</style>