<template>
  <RealTimeQuoteCard 
    :symbol="symbol" 
    :market="market" 
    :auto-refresh-interval="autoRefreshInterval"
    :show-refresh-controls="showRefreshControls"
    :fetch-data="fetchStockQuote"
  />
</template>

<script setup lang="ts">
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchStockQuote } from '@/components/Common/RealTimeQuote/adapters/stockAdapter'

withDefaults(defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  autoRefreshInterval?: number
  showRefreshControls?: boolean
}>(), {
  autoRefreshInterval: 5000,
  showRefreshControls: true
})
</script>

<style scoped>
@import '@/assets/styles/components/TrulyUnifiedRealTimeQuoteCard.css';
</style>