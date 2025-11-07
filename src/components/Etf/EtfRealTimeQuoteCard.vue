<template>
  <RealTimeQuoteCard 
    :symbol="symbol" 
    :market="market" 
    :quote="quoteData || undefined" 
    :auto-refresh-interval="autoRefreshInterval"
    :show-refresh-controls="showRefreshControls"
    :price-decimals="3"
    :fetch-data="fetchEtfQuoteWithFallback"
    @update:quote="onQuoteUpdate"
  />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchEtfQuote } from '@/components/Common/RealTimeQuote/adapters/etfAdapter'
import type { RealTimeQuoteData } from '@/components/Common/RealTimeQuote/types'
import { serviceRegistry, SERVICE_KEYS, type IEtfWsApiService } from '@/core'

const props = withDefaults(defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  quote?: RealTimeQuoteData
  autoRefreshInterval?: number
  showRefreshControls?: boolean
}>(), {
  autoRefreshInterval: 5000,
  showRefreshControls: true
})

const emit = defineEmits<{
  (e: 'update:quote', quote: RealTimeQuoteData): void
}>()

const quoteData = ref<RealTimeQuoteData | null>(null)

// 如果传入了报价数据，直接使用
if (props.quote) {
  quoteData.value = props.quote
}

// 使用WebSocket获取ETF报价数据
const fetchEtfQuoteWs = async (symbol: string): Promise<RealTimeQuoteData> => {
  if (!props.market) {
    throw new Error('Market is required')
  }

  return new Promise((resolve, reject) => {
    const callbacks = {
      onQuoteUpdate: (quote: RealTimeQuoteData) => {
        resolve(quote)
      },
      onError: (error: Error) => {
        reject(error)
      }
    }

    try {
      // 通过依赖注入获取ETF WebSocket API服务，避免直接依赖
      const etfWsApi = serviceRegistry.get<IEtfWsApiService>(SERVICE_KEYS.ETF_WS_API)
      if (!etfWsApi) {
        throw new Error('ETF WebSocket API服务未注册')
      }
      // 确保market不为undefined
      const market = props.market || 'SH'
      etfWsApi.subscribeQuote(symbol, market, callbacks)
    } catch (error) {
      reject(error)
    }
  })
}

// 如果提供了symbol和market，则使用WebSocket获取数据，否则使用HTTP
const fetchEtfQuoteWithFallback = async (symbol: string, market: string): Promise<RealTimeQuoteData> => {
  if (props.symbol && props.market) {
    try {
      // 尝试使用WebSocket获取数据
      return await fetchEtfQuoteWs(symbol)
    } catch (error) {
      // WebSocket失败时回退到HTTP
      return await fetchEtfQuote(symbol, props.market)
    }
  } else {
    // 没有提供symbol和market时使用HTTP
    const marketValue = market || props.market || 'SH'
    return await fetchEtfQuote(symbol, marketValue as 'SH' | 'SZ')
  }
}

const onQuoteUpdate = (quote: RealTimeQuoteData) => {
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
