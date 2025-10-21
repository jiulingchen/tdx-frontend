<template>
  <RealTimeQuoteCard 
    :symbol="symbol" 
    :market="market" 
    :quote="quoteData" 
    :auto-refresh-interval="autoRefreshInterval"
    :show-refresh-controls="showRefreshControls"
    :price-decimals="3"
    :fetch-data="fetchCbQuote"
    @update:quote="onQuoteUpdate"
  />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchCbQuote } from '@/components/Common/RealTimeQuote/adapters/cbAdapter'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'

const props = withDefaults(defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  quote?: ConvertibleBondQuote
  autoRefreshInterval?: number
  showRefreshControls?: boolean
}>(), {
  autoRefreshInterval: 5000,
  showRefreshControls: true
})

const emit = defineEmits<{
  (e: 'update:quote', quote: ConvertibleBondQuote): void
}>()

const quoteData = ref<ConvertibleBondQuote | null>(null)

// 如果传入了报价数据，直接使用
if (props.quote) {
  quoteData.value = props.quote
}

const onQuoteUpdate = (quote: ConvertibleBondQuote) => {
  quoteData.value = quote
  emit('update:quote', quote)
}

// 监听报价数据变化
watch(() => props.quote, (newQuote) => {
  if (newQuote) {
    quoteData.value = newQuote
  }
}, { immediate: true })
</script>

<style scoped>
@import '@/assets/styles/components/TrulyUnifiedRealTimeQuoteCard.css';
</style>