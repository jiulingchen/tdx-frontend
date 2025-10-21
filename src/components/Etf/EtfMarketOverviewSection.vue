<template>
  <MarketOverview 
    title="ETF市场概览" 
    theme="etf"
    @refresh="handleRefresh"
  >
    <div class="overview-grid">
      <MarketOverviewItem
        title="ETF总数"
        :value="props.overview?.totalCount || 0"
        :trend="props.overview?.totalChange"
      />
      <MarketOverviewItem
        title="总成交额"
        :value="formatAmount(props.overview?.totalAmount || 0)"
        description="亿元"
      />
      <MarketOverviewItem
        title="平均涨跌幅"
        :value="(props.overview?.avgChangePercent ? props.overview?.avgChangePercent.toFixed(2) + '%' : '0.00%')"
        :trend="props.overview?.avgChange"
      />
      <MarketOverviewItem
        title="市场分布"
        :value="`${props.overview?.shCount || 0} / ${props.overview?.szCount || 0}`"
        description="沪市 / 深市"
      />
    </div>
  </MarketOverview>
</template>

<script setup lang="ts">
import { MarketOverview, MarketOverviewItem } from '@/components/Common/MarketOverview'

interface EtfMarketOverview {
  totalCount: number
  totalVolume: number
  totalAmount: number
  avgChangePercent: number
  shCount?: number
  szCount?: number
  totalChange?: number
  avgChange?: number
}

const props = defineProps<{
  overview?: EtfMarketOverview
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const handleRefresh = () => {
  emit('refresh')
}

const formatAmount = (amount: number): string => {
  if (amount >= 100000000) {
    return (amount / 100000000).toFixed(2)
  } else if (amount >= 10000) {
    return (amount / 10000).toFixed(2)
  }
  return amount.toFixed(2)
}
</script>