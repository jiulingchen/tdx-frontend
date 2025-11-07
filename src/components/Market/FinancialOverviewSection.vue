<template>
  <FinancialOverview 
    :title="title"
    :type="type"
    @refresh="handleRefresh"
  >
    <div class="overview-grid">
      <FinancialOverviewItem
        :title="getMarketTitle('SZ')"
        :value="props.overview?.szCount || 0"
        :description="getMarketDescription('SZ')"
        :type="type"
      />
      <FinancialOverviewItem
        :title="getMarketTitle('SH')"
        :value="props.overview?.shCount || 0"
        :description="getMarketDescription('SH')"
        :type="type"
      />
      <FinancialOverviewItem
        title="今日成交"
        :value="formatVolume(props.overview?.totalVolume || 0)"
        description="总成交量"
        :type="type"
      />
      <FinancialOverviewItem
        title="成交金额"
        :value="formatAmount(props.overview?.totalAmount || 0)"
        description="总成交额"
        :type="type"
      />
    </div>
  </FinancialOverview>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { FinancialOverview, FinancialOverviewItem } from '@/components/Common/FinancialOverview'
import '@/assets/styles/components/Common/FinancialOverview/FinancialOverview.css'

interface FinancialOverviewData {
  szCount: number
  shCount: number
  totalVolume: number
  totalAmount: number
}

const props = withDefaults(defineProps<{
  overview?: FinancialOverviewData
  type?: 'stock' | 'cb' | 'etf'
}>(), {
  overview: () => ({
    szCount: 0,
    shCount: 0,
    totalVolume: 0,
    totalAmount: 0
  }),
  type: 'stock'
})

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

// 计算标题
const title = computed(() => {
  switch (props.type) {
    case 'cb':
      return '可转债市场概览'
    case 'etf':
      return 'ETF市场概览'
    default:
      return '股票市场概览'
  }
})

// 获取市场标题
const getMarketTitle = (market: string) => {
  switch (props.type) {
    case 'cb':
      return market === 'SZ' ? '深市可转债' : '沪市可转债'
    case 'etf':
      return market === 'SZ' ? '深市ETF' : '沪市ETF'
    default:
      return market === 'SZ' ? '深市股票' : '沪市股票'
  }
}

// 获取市场描述
const getMarketDescription = (market: string) => {
  return market === 'SZ' ? '深圳证券交易所' : '上海证券交易所'
}

const handleRefresh = () => {
  emit('refresh')
}

const formatVolume = (volume: number): string => {
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
}

const formatAmount = (amount: number): string => {
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(2)}亿`
  } else if (amount >= 10000) {
    return `${(amount / 10000).toFixed(2)}万`
  }
  return amount.toFixed(2)
}
</script>

<style scoped>
.overview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 20px;
  padding: 0 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
  }
}

@media (max-width: 480px) {
  .overview-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>