import { ref, onMounted, onUnmounted, watch } from 'vue'
import { cbRealtimeBarsWsService } from '@/modules/cb/cbRealtimeBarsWsService'
import type { Schemas } from '@/types/generated/api-types'

type Bar = Schemas.Bar

interface UseCbRealtimeKlineOptions {
  symbol: string
  market: 'SH' | 'SZ'
  period?: string
  enabled?: boolean
}

export function useCbRealtimeKline(options: UseCbRealtimeKlineOptions) {
  const { symbol: initialSymbol, market: initialMarket, period: initialPeriod = '1m', enabled = true } = options

  // 使用ref来跟踪当前值
  const currentSymbol = ref(initialSymbol)
  const currentMarket = ref(initialMarket)
  const currentPeriod = ref(initialPeriod)
  
  const bars = ref<Bar[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const wsConnected = ref(false)

  // WebSocket回调
  const wsCallbacks = {
    onBarsUpdate: (newBars: Bar[]) => {
      // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
      if (bars.value && bars.value.length > 0) {
        // 合并新数据，保留最新的K线数据
        bars.value = newBars
      } else {
        bars.value = newBars
      }
      error.value = null
      loading.value = false
    },
    onError: (err: Error) => {
      console.error('可转债WebSocket错误:', err)
      error.value = err.message || 'WebSocket连接错误'
      wsConnected.value = false
      loading.value = false
    },
    onOpen: () => {
      wsConnected.value = true
      error.value = null
    },
    onClose: () => {
      wsConnected.value = false
    }
  }

  // 订阅WebSocket
  const subscribe = () => {
    if (!enabled || !currentSymbol.value || !currentMarket.value) {
      return
    }

    try {
      cbRealtimeBarsWsService.setCallbacks(wsCallbacks)
      cbRealtimeBarsWsService.connect(currentSymbol.value, currentMarket.value, currentPeriod.value)
      loading.value = true
    } catch (err: any) {
      error.value = err?.message || '订阅失败'
      loading.value = false
    }
  }

  // 取消订阅
  const unsubscribe = () => {
    cbRealtimeBarsWsService.disconnect()
    wsConnected.value = false
  }

  // 重新订阅（用于切换周期等）
  const resubscribe = (newSymbol?: string, newMarket?: 'SH' | 'SZ', newPeriod?: string) => {
    unsubscribe()
    if (newSymbol !== undefined) currentSymbol.value = newSymbol
    if (newMarket !== undefined) currentMarket.value = newMarket
    if (newPeriod !== undefined) currentPeriod.value = newPeriod
    subscribe()
  }
  
  // 更新参数（不重新订阅）
  const updateParams = (newSymbol?: string, newMarket?: 'SH' | 'SZ', newPeriod?: string) => {
    if (newSymbol !== undefined) currentSymbol.value = newSymbol
    if (newMarket !== undefined) currentMarket.value = newMarket
    if (newPeriod !== undefined) currentPeriod.value = newPeriod
  }

  // 监听参数变化并自动重新订阅
  watch([currentSymbol, currentMarket, currentPeriod], ([newSymbol, newMarket, newPeriod], [oldSymbol, oldMarket, oldPeriod]) => {
    // 只有在值真正改变时才重新订阅
    if (enabled && newSymbol && newMarket && 
        (newSymbol !== oldSymbol || newMarket !== oldMarket || newPeriod !== oldPeriod)) {
      resubscribe(newSymbol, newMarket, newPeriod)
    }
  })

  // 组件挂载时订阅
  onMounted(() => {
    if (enabled) {
      subscribe()
    }
  })

  // 组件卸载时取消订阅
  onUnmounted(() => {
    unsubscribe()
  })

  return {
    bars,
    loading,
    error,
    wsConnected,
    subscribe,
    unsubscribe,
    resubscribe,
    updateParams
  }
}
