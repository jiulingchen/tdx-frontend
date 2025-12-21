import { ref, onMounted, onUnmounted, watch } from 'vue'
import { serviceRegistry, SERVICE_KEYS, type IEtfRealtimeBarsWsService } from '@/core'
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
      // 参数无效，跳过订阅
      return
    }

    const symbol = currentSymbol.value.trim()
    const market = currentMarket.value
    const category = currentCategory.value
    const limit = currentLimit.value

    // 再次验证参数
    if (!symbol) {
      // 参数无效，跳过订阅
      return
    }

    try {
      loading.value = true
      error.value = null
      // 通过依赖注入获取ETF RealtimeBarsWsService，避免直接依赖
      const etfRealtimeBarsWsService = serviceRegistry.get<IEtfRealtimeBarsWsService>(SERVICE_KEYS.ETF_REALTIME_BARS_WS)
      if (!etfRealtimeBarsWsService) {
        throw new Error('ETF RealtimeBarsWsService服务未注册')
      }
      // connect 现在是 async，但我们不需要等待它完成
      const subscribePromise = (etfRealtimeBarsWsService as any).subscribe?.(symbol, market, category, limit, wsCallbacks) || 
                               etfRealtimeBarsWsService.connect(symbol, market, category, limit, wsCallbacks)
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
    // 通过依赖注入获取ETF RealtimeBarsWsService，避免直接依赖
    const etfRealtimeBarsWsService = serviceRegistry.get<IEtfRealtimeBarsWsService>(SERVICE_KEYS.ETF_REALTIME_BARS_WS)
    if (etfRealtimeBarsWsService) {
      (etfRealtimeBarsWsService as any).unsubscribe?.() || etfRealtimeBarsWsService.disconnect(true)
    }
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

  // 监听enabled状态变化
  watch(enabledState, (newEnabled, oldEnabled) => {
    if (newEnabled && !oldEnabled) {
      // 从禁用变为启用，如果参数有效则订阅
      if (currentSymbol.value && currentSymbol.value.trim() && currentMarket.value) {
        subscribe()
      }
    } else if (!newEnabled && oldEnabled) {
      // 从启用变为禁用，取消订阅
      if (resubscribeTimer) {
        clearTimeout(resubscribeTimer)
        resubscribeTimer = null
      }
      unsubscribe()
    }
  })

  // 监听参数变化（使用防抖，避免频繁重新订阅）
  watch([currentSymbol, currentMarket, currentCategory, currentLimit], ([newSymbol, newMarket, newCategory, newLimit], [oldSymbol, oldMarket, oldCategory, oldLimit]) => {
    // 检查值是否真的变化
    if (newSymbol === oldSymbol && 
        newMarket === oldMarket && 
        newCategory === oldCategory && 
        newLimit === oldLimit) {
      return
    }
    
    if (enabledState.value) {
      // 清除之前的防抖定时器
      if (resubscribeTimer) {
        clearTimeout(resubscribeTimer)
        resubscribeTimer = null
      }
      
      // 延迟重新订阅，避免参数连续变化时频繁重新订阅
      resubscribeTimer = setTimeout(() => {
        // 再次检查值是否变化（防止在延迟期间值又变回去了）
        if (currentSymbol.value !== oldSymbol || 
            currentMarket.value !== oldMarket || 
            currentCategory.value !== oldCategory || 
            currentLimit.value !== oldLimit) {
          resubscribe()
        }
        resubscribeTimer = null
      }, 300) // 增加到300ms防抖，避免频繁切换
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