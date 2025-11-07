<template>
  <RealTimeQuoteCard 
    :symbol="symbol" 
    :market="market" 
    :quote="quoteData || undefined" 
    :auto-refresh-interval="autoRefreshInterval"
    :show-refresh-controls="showRefreshControls"
    :price-decimals="3"
    :fetch-data="fetchCbQuoteWithFallback"
    @update:quote="onQuoteUpdate"
  />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchCbQuote } from '@/components/Common/RealTimeQuote/adapters/cbAdapter'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'
import type { RealTimeQuoteData } from '@/components/Common/RealTimeQuote/types'
import { serviceRegistry, SERVICE_KEYS, type ICbWsApiService } from '@/core'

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

// 使用WebSocket获取可转债报价数据
const fetchCbQuoteWs = async (symbol: string): Promise<RealTimeQuoteData> => {
  if (!props.market) {
    throw new Error('Market is required')
  }

  return new Promise((resolve, reject) => {
    const callbacks = {
      onQuoteUpdate: (quote: ConvertibleBondQuote) => {
        const quoteData: RealTimeQuoteData = {
          symbol: quote.symbol,
          name: quote.name,
          market: quote.market,
          lastPrice: quote.lastPrice,
          change: quote.change,
          changePercent: quote.changePercent,
          volume: quote.volume,
          turnover: quote.turnover,
          open: quote.open,
          high: quote.high,
          low: quote.low,
          prevClose: quote.prevClose,
          updateTime: quote.updateTime
        }
        resolve(quoteData)
      },
      onError: (error: Error) => {
        reject(error)
      }
    }

    try {
      // 通过依赖注入获取CB WebSocket API服务，避免直接依赖
      const cbWsApi = serviceRegistry.get<ICbWsApiService>(SERVICE_KEYS.CB_WS_API)
      if (!cbWsApi) {
        throw new Error('CB WebSocket API服务未注册')
      }
      // 确保market不为undefined
      const market = props.market || 'SH'
      cbWsApi.subscribeQuote(symbol, market, callbacks)
    } catch (error) {
      reject(error)
    }
  })
}

// 如果提供了symbol和market，则使用WebSocket获取数据，否则使用HTTP
const fetchCbQuoteWithFallback = async (symbol: string): Promise<RealTimeQuoteData> => {
  if (props.symbol && props.market) {
    try {
      // 尝试使用WebSocket获取数据
      return await fetchCbQuoteWs(symbol)
    } catch (error) {
      // WebSocket失败时回退到HTTP（使用可选链，避免未初始化时出错）
      if (fetchCbQuote) {
        return await fetchCbQuote(symbol)
      }
      throw new Error('CB报价适配器未初始化')
    }
  } else {
    // 没有提供symbol和market时使用HTTP（使用可选链，避免未初始化时出错）
    if (fetchCbQuote) {
      return await fetchCbQuote(symbol)
    }
    throw new Error('CB报价适配器未初始化')
  }
}

const onQuoteUpdate = (quote: RealTimeQuoteData) => {
  // Convert RealTimeQuoteData back to ConvertibleBondQuote by adding missing fields with default values
  // Ensure market type compatibility
  const fullQuote: ConvertibleBondQuote = {
    symbol: quote.symbol,
    name: quote.name,
    market: quote.market as 'SH' | 'SZ', // Type assertion since we know it will be SH or SZ
    lastPrice: quote.lastPrice,
    change: quote.change,
    changePercent: quote.changePercent,
    volume: quote.volume,
    turnover: quote.turnover,
    open: quote.open,
    high: quote.high,
    low: quote.low,
    prevClose: quote.prevClose,
    updateTime: quote.updateTime,
    conversionPremium: 0,
    bondYield: 0,
    impliedVolatility: 0,
    underlyingPrice: 0,
    underlyingChange: 0,
    underlyingChangePercent: 0
  }
  quoteData.value = fullQuote
  emit('update:quote', fullQuote)
}

// 监听报价数据变化
watch(() => props.quote, (newQuote) => {
  if (newQuote) {
    quoteData.value = newQuote
  }
}, { immediate: true })
</script>