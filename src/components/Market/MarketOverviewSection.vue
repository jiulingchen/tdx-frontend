<template>
  <MarketOverview 
    title="市场概览" 
    @refresh="handleRefresh"
  >
    <div class="overview-grid">
      <MarketOverviewItem
        title="深市股票"
        :value="props.overview?.szCount || 0"
        description="深圳证券交易所"
      />
      <MarketOverviewItem
        title="沪市股票"
        :value="props.overview?.shCount || 0"
        description="上海证券交易所"
      />
      <MarketOverviewItem
        title="今日成交"
        :value="formatVolume(props.overview?.totalVolume || 0)"
        description="总成交量"
      />
      <MarketOverviewItem
        title="成交金额"
        :value="formatAmount(props.overview?.totalAmount || 0)"
        description="总成交额"
      />
    </div>
  </MarketOverview>
</template>

<script setup lang="ts">
import { MarketOverview, MarketOverviewItem } from '@/components/Common/MarketOverview'

interface MarketOverviewData {
  szCount: number
  shCount: number
  totalVolume: number
  totalAmount: number
}

const props = defineProps<{
  overview: MarketOverviewData
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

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