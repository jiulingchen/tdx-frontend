import { ref, onMounted, onUnmounted, watch } from 'vue'
import { etfRealtimeBarsWsService } from '@/modules/etf/etfRealtimeBarsWsService'
import type { Schemas } from '@/types/generated/api-types'

export interface UseEtfRealtimeKlineOptions {
  symbol?: string
  market?: 'SH' | 'SZ'
  category?: string
  limit?: number
  enabled?: boolean
}

export function useEtfRealtimeKline(options: UseEtfRealtimeKlineOptions = {}) {
  const {
    symbol: initialSymbol = '',
    market: initialMarket = 'SH',
    category: initialCategory = '1m',
    limit: initialLimit = 100,
    enabled = true
  } = options

  // 响应式状态
  const currentSymbol = ref(initialSymbol)
  const currentMarket = ref(initialMarket)
  const currentCategory = ref(initialCategory)
  const currentLimit = ref(initialLimit)
  const enabledState = ref(enabled)

  const bars = ref<Schemas.Bar[]>([])
  const name = ref<string | undefined>(undefined)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const wsConnected = ref(false)

  // WebSocket回调
  const wsCallbacks = {
    onBarsUpdate: (newBars: Schemas.Bar[], newName?: string) => {
      bars.value = [...newBars]
      if (newName && newName.trim()) {
        name.value = newName
      }
      loading.value = false
      error.value = null
    },
    onError: (err: Error) => {
      console.error('ETF WebSocket错误:', err)
      error.value = err.message || 'WebSocket连接错误'
      wsConnected.value = false
      loading.value = false
    },
    onConnect: () => {
      wsConnected.value = true
      error.value = null
    },
    onDisconnect: () => {
      wsConnected.value = false
    }
  }

  // 订阅函数
  const subscribe = () => {
    if (!enabledState.value) {
      return
    }

    // 更严格的参数验证
    if (!currentSymbol.value || !currentMarket.value || 
        currentSymbol.value === '' || !currentSymbol.value.trim()) {
      console.warn('ETF subscribe failed: 参数无效', { 
        enabled: enabledState.value, 
        symbol: currentSymbol.value, 
        market: currentMarket.value 
      })
      return
    }

    const symbol = currentSymbol.value.trim()
    const market = currentMarket.value
    const category = currentCategory.value
    const limit = currentLimit.value

    // 再次验证参数
    if (!symbol) {
      console.warn('ETF subscribe failed: 参数无效', { symbol, market })
      return
    }

    try {
      loading.value = true
      error.value = null
      // connect 现在是 async，但我们不需要等待它完成
      const subscribePromise = etfRealtimeBarsWsService.subscribe(symbol, market, category, limit, wsCallbacks)
      if (subscribePromise && typeof subscribePromise.then === 'function') {
        subscribePromise.catch((err: any) => {
          console.error('ETF WebSocket连接失败:', err)
          error.value = err?.message || '订阅失败'
          loading.value = false
        })
      }
    } catch (err: any) {
      console.error('ETF WebSocket连接失败:', err)
      error.value = err?.message || '订阅失败'
      loading.value = false
    }
  }

  // 取消订阅
  const unsubscribe = () => {
    etfRealtimeBarsWsService.unsubscribe()
    wsConnected.value = false
    loading.value = false
  }

  // 防抖定时器，避免频繁重新订阅
  let resubscribeTimer: ReturnType<typeof setTimeout> | null = null

  // 重新订阅
  const resubscribe = () => {
    // 清除之前的防抖定时器
    if (resubscribeTimer) {
      clearTimeout(resubscribeTimer)
      resubscribeTimer = null
    }
    
    unsubscribe()
    // 延迟重新订阅，确保旧连接完全关闭
    resubscribeTimer = setTimeout(() => {
      subscribe()
      resubscribeTimer = null
    }, 150)
  }

  // 更新参数并重新订阅
  const updateParams = (newSymbol?: string, newMarket?: 'SH' | 'SZ', newCategory?: string, newLimit?: number) => {
    if (newSymbol !== undefined) currentSymbol.value = newSymbol
    if (newMarket !== undefined) currentMarket.value = newMarket
    if (newCategory !== undefined) currentCategory.value = newCategory
    if (newLimit !== undefined) currentLimit.value = newLimit
    
    if (enabledState.value) {
      resubscribe()
    }
  }

  // 启用/禁用
  const setEnabled = (enabled: boolean) => {
    enabledState.value = enabled
    if (enabled) {
      // 只有在参数有效时才订阅，避免空参数订阅
      if (currentSymbol.value && currentSymbol.value.trim() && currentMarket.value) {
        subscribe()
      }
    } else {
      // 清除防抖定时器
      if (resubscribeTimer) {
        clearTimeout(resubscribeTimer)
        resubscribeTimer = null
      }
      unsubscribe()
    }
  }

  // 监听参数变化（使用防抖，避免频繁重新订阅）
  watch([currentSymbol, currentMarket, currentCategory, currentLimit], () => {
    if (enabledState.value) {
      // 清除之前的防抖定时器
      if (resubscribeTimer) {
        clearTimeout(resubscribeTimer)
        resubscribeTimer = null
      }
      
      // 延迟重新订阅，避免参数连续变化时频繁重新订阅
      resubscribeTimer = setTimeout(() => {
        resubscribe()
        resubscribeTimer = null
      }, 200)
    }
  })

  // 组件挂载时自动订阅
  onMounted(() => {
    if (enabledState.value) {
      subscribe()
    }
  })

  // 组件卸载时取消订阅
  onUnmounted(() => {
    // 清除防抖定时器
    if (resubscribeTimer) {
      clearTimeout(resubscribeTimer)
      resubscribeTimer = null
    }
    unsubscribe()
  })

  return {
    // 状态
    bars,
    name,
    loading,
    error,
    wsConnected,
    
    // 参数
    symbol: currentSymbol,
    market: currentMarket,
    category: currentCategory,
    limit: currentLimit,
    enabled: enabledState,
    
    // 方法
    subscribe,
    unsubscribe,
    resubscribe,
    updateParams,
    setEnabled
  }
}