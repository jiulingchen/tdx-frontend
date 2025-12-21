import { ref, onMounted, onUnmounted, watch } from 'vue'
import { serviceRegistry, SERVICE_KEYS, type ICbRealtimeBarsWsService } from '@/core'
import type { Schemas } from '@/types/generated/api-types'

type Bar = Schemas.Bar

export interface UseCbRealtimeKlineOptions {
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
  const name = ref<string | undefined>(undefined)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const wsConnected = ref(false)

  // WebSocket回调
  const wsCallbacks = {
    onBarsUpdate: (newBars: Bar[], newName?: string) => {
      // 强制创建新的数组引用，确保Vue响应式系统触发更新
      bars.value = [...newBars]
      // 更新name：如果newName是undefined，不更新（保持原值）；否则更新（包括null和空字符串）
      if (newName !== undefined) {
        // 如果是null或空字符串，设置为undefined（让chartName使用props.name作为回退）
        name.value = (newName && newName.trim()) ? newName : undefined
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
    // 如果未启用，静默返回（这是正常状态，不需要警告）
    if (!enabled) {
      return
    }
    
    // 检查参数有效性
    if (!currentSymbol.value || !currentMarket.value) {
      // 参数无效，跳过订阅
      return
    }
    
    // 额外检查参数是否为空字符串或无效值
    const symbol = currentSymbol.value.trim()
    const market = currentMarket.value.trim()
    
    if (!symbol || !market || symbol === '' || market === '' || symbol === 'null' || market === 'null') {
      // 参数无效，跳过订阅
      return
    }

    try {
      // 通过依赖注入获取CB RealtimeBarsWsService，避免直接依赖
      const cbRealtimeBarsWsService = serviceRegistry.get<ICbRealtimeBarsWsService>(SERVICE_KEYS.CB_REALTIME_BARS_WS)
      if (!cbRealtimeBarsWsService) {
        throw new Error('CB RealtimeBarsWsService服务未注册')
      }
      cbRealtimeBarsWsService.setCallbacks(wsCallbacks)
      cbRealtimeBarsWsService.connect(symbol, market, currentPeriod.value)
      loading.value = true
    } catch (err: any) {
      console.error('可转债WebSocket连接失败:', err)
      error.value = err?.message || '订阅失败'
      loading.value = false
    }
  }

  // 取消订阅
  const unsubscribe = () => {
    // 通过依赖注入获取CB RealtimeBarsWsService，避免直接依赖
    const cbRealtimeBarsWsService = serviceRegistry.get<ICbRealtimeBarsWsService>(SERVICE_KEYS.CB_REALTIME_BARS_WS)
    if (cbRealtimeBarsWsService) {
      cbRealtimeBarsWsService.disconnect(true) // 组件卸载时清空 symbol 和 market
    }
    wsConnected.value = false
  }

  // 重新订阅（用于切换周期等）
  const resubscribe = (newSymbol?: string, newMarket?: 'SH' | 'SZ', newPeriod?: string) => {
    unsubscribe()
    // 清空旧数据，避免使用旧周期的数据
    bars.value = []
    loading.value = true
    if (newSymbol !== undefined) currentSymbol.value = newSymbol
    if (newMarket !== undefined) currentMarket.value = newMarket
    if (newPeriod !== undefined) currentPeriod.value = newPeriod
    subscribe()
  }
  
  // 更新参数（不重新订阅）
  const updateParams = (newSymbol?: string, newMarket?: 'SH' | 'SZ', newPeriod?: string) => {
    // 检查参数有效性，只有在有效时才更新
    if (newSymbol !== undefined) {
      const trimmedSymbol = newSymbol.trim()
      if (trimmedSymbol && trimmedSymbol !== 'null') {
        currentSymbol.value = trimmedSymbol
      }
    }
    if (newMarket !== undefined && newMarket.trim() !== '') {
      currentMarket.value = newMarket
    }
    if (newPeriod !== undefined && newPeriod.trim() !== '') {
      currentPeriod.value = newPeriod
    }
  }

  // 监听参数变化并自动重新订阅（添加防抖，避免频繁切换）
  // 注意：只监听symbol和market的变化，不监听period的变化，因为period的变化由外部手动调用resubscribe处理
  let resubscribeTimer: ReturnType<typeof setTimeout> | null = null
  
  watch([currentSymbol, currentMarket], ([newSymbol, newMarket], [oldSymbol, oldMarket]) => {
    // 检查值是否真的变化
    if (newSymbol === oldSymbol && newMarket === oldMarket) {
      return
    }
    
    // 只有在值真正改变时才重新订阅
    if (enabled && newSymbol && newMarket &&
        (newSymbol !== oldSymbol || newMarket !== oldMarket)) {
      // 清除之前的防抖定时器
      if (resubscribeTimer) {
        clearTimeout(resubscribeTimer)
        resubscribeTimer = null
      }
      
      // 防抖：延迟重新订阅，避免参数连续变化时频繁重新订阅
      resubscribeTimer = setTimeout(() => {
        // 再次检查值是否变化（防止在延迟期间值又变回去了）
        if (currentSymbol.value !== oldSymbol || currentMarket.value !== oldMarket) {
          resubscribe(currentSymbol.value, currentMarket.value, currentPeriod.value)
        }
        resubscribeTimer = null
      }, 300) // 300ms防抖，避免频繁切换
    }
  })
  
  // 组件卸载时清理定时器
  onUnmounted(() => {
    if (resubscribeTimer) {
      clearTimeout(resubscribeTimer)
      resubscribeTimer = null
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
    name,
    loading,
    error,
    wsConnected,
    subscribe,
    unsubscribe,
    resubscribe,
    updateParams
  }
}
