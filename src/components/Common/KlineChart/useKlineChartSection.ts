import { onBeforeUnmount, onMounted, ref, watch, computed } from 'vue'
import * as echarts from 'echarts'
import { renderKline } from '@/modules/market/klineChart/chartRenderer'
import type { KlineChartProps, KlineChartEmits } from './types'
import { useRealtimeKline } from '@/modules/market/composables/useRealtimeKline'
import { useCbRealtimeKline } from '@/modules/cb/composables/useCbRealtimeKline'
import type { Schemas } from '@/types/generated/api-types'

type Bar = Schemas.Bar

export function useKlineChartSection(props: KlineChartProps, emit: KlineChartEmits) {
  // 响应式状态
  const localKCategory = ref(props.kCategory)
  const klineRef = ref<HTMLDivElement | null>(null)
  let kChart: echarts.ECharts | null = null
  // 添加防抖定时器
  let watchDataChangeDebounceTimer: number | null = null

  // 从props中推断市场
  const inferMarket = (): 'SH' | 'SZ' => {
    // 优先使用props传入的market
    if (props.market) {
      return props.market
    }
    
    // 其次从name推断
    let market: 'SH' | 'SZ' = 'SZ'
    if (props.name) {
      if (props.name.includes('沪市') || props.name.includes('上海')) {
        market = 'SH'
      } else if (props.name.includes('深市') || props.name.includes('深圳')) {
        market = 'SZ'
      }
    }
    // 如果还是默认值，尝试从symbol推断市场
    if (market === 'SZ' && props.symbol) {
      // 上海交易所的股票代码通常以6开头，可转债以11开头
      if (props.symbol.startsWith('6') || props.symbol.startsWith('11')) {
        market = 'SH'
      }
      // 深市可转债代码以12开头
      else if (props.symbol.startsWith('12')) {
        market = 'SZ'
      }
    }
    return market
  }

  const market = computed(() => inferMarket())

  // 判断是否为可转债（可转债代码以11或12开头）
  const isCb = computed(() => {
    if (!props.symbol) return false
    return props.symbol.startsWith('11') || props.symbol.startsWith('12')
  })

  // 使用WebSocket实时K线数据
  const enableRealtime = computed(() => !!(props.enableRealtime && props.symbol))
  
  // 根据是否为可转债，选择不同的composable
  // 创建一个ref来存储enabled状态
  const enabled = computed(() => enableRealtime.value)
  
  const stockRealtimeKline = useRealtimeKline({
    symbol: props.symbol || '',
    market: market.value,
    period: props.kCategory || 'day',
    enabled: enabled.value && !isCb.value
  })

  const cbRealtimeKline = useCbRealtimeKline({
    symbol: props.symbol || '',
    market: market.value,
    period: props.kCategory || 'day',
    enabled: enabled.value && isCb.value
  })

  // 统一接口 - 始终使用两个composable，根据条件启用/禁用
  const wsBars = computed(() => {
    if (isCb.value && cbRealtimeKline) {
      return cbRealtimeKline.bars.value
    }
    if (!isCb.value && stockRealtimeKline) {
      return stockRealtimeKline.bars.value
    }
    return []
  })
  
  // 获取WebSocket返回的名称
  const wsName = computed(() => {
    if (isCb.value && cbRealtimeKline) {
      return cbRealtimeKline.name.value
    }
    if (!isCb.value && stockRealtimeKline) {
      return stockRealtimeKline.name.value
    }
    return undefined
  })
  
  // 最终使用的名称：优先使用WebSocket返回的，否则使用props.name
  const chartName = computed(() => {
    return wsName.value || props.name
  })
  
  const wsLoading = computed(() => {
    if (isCb.value && cbRealtimeKline) {
      return cbRealtimeKline.loading.value
    }
    if (!isCb.value && stockRealtimeKline) {
      return stockRealtimeKline.loading.value
    }
    return false
  })
  
  const wsError = computed(() => {
    if (isCb.value && cbRealtimeKline) {
      return cbRealtimeKline.error.value
    }
    if (!isCb.value && stockRealtimeKline) {
      return stockRealtimeKline.error.value
    }
    return null
  })
  
  const wsConnected = computed(() => {
    if (isCb.value && cbRealtimeKline) {
      return cbRealtimeKline.wsConnected.value
    }
    if (!isCb.value && stockRealtimeKline) {
      return stockRealtimeKline.wsConnected.value
    }
    return false
  })
  
  const updateWsParams = (newSymbol?: string, newMarket?: 'SH' | 'SZ', newPeriod?: string) => {
    // 如果symbol无效，不更新参数
    if (newSymbol !== undefined && (!newSymbol || newSymbol.trim() === '')) {
      return
    }
    
    // 同时更新两个composable的参数，让它们内部决定是否启用
    cbRealtimeKline?.updateParams(newSymbol, newMarket, newPeriod)
    stockRealtimeKline?.updateParams(newSymbol, newMarket, newPeriod)
  }

  // 使用一个ref来缓存旧数据，避免切换周期时显示空数据
  const cachedBars = ref<Bar[]>([])
  
  // 根据是否启用实时数据，选择数据源
  const chartBars = computed(() => {
    // 如果启用了实时数据
    if (enableRealtime.value) {
      // 如果WebSocket数据可用，使用WebSocket数据并更新缓存
      if (wsBars.value && wsBars.value.length > 0) {
        cachedBars.value = [...wsBars.value as any[]]
        return cachedBars.value
      }
      // 如果WebSocket正在加载或已连接但数据为空，使用缓存的旧数据
      if (wsLoading.value || wsConnected.value) {
        return cachedBars.value.length > 0 ? cachedBars.value : []
      }
    }
    
    // 如果没有启用实时数据，使用props.bars（HTTP数据）
    if (props.bars && props.bars.length > 0) {
      return [...props.bars]
    }
    
    // 最后回退到缓存数据
    if (cachedBars.value.length > 0) {
      return cachedBars.value
    }
    
    return []
  })

  // 移除对props.kCategory的watch监听
  // 因为onCategoryChange已经处理了周期切换
  // watch(() => props.kCategory, (newVal) => {
  //   localKCategory.value = newVal
  //   // 更新WebSocket参数
  //   if (enableRealtime.value) {
  //     updateWsParams(undefined, undefined, newVal)
  //   }
  //   // 立即触发图表重新渲染，不使用防抖
  //   if (kChart && klineRef.value) {
  //     const updatedProps = { ...props, bars: chartBars.value }
  //     const result = renderKline({ kChart, klineRef: klineRef.value, props: updatedProps, localKCategory: localKCategory.value, isDark: props.isDark || false })
  //     kChart = result.kChart
  //   }
  // })

  // 监听symbol变化
  watch(() => props.symbol, (newSymbol, oldSymbol) => {
    if (enableRealtime.value && newSymbol !== oldSymbol) {
      updateWsParams(newSymbol, market.value, props.kCategory || 'day')
    }
  })

  // 方法
  const onCategoryChange = (name: string) => {
    localKCategory.value = name as any
    emit('update:kCategory', name as any)
    
    // 如果启用了实时数据，重新订阅WebSocket
    if (enableRealtime.value) {
      // 使用resubscribe重新建立WebSocket连接
      if (props.symbol) {
        // 根据是否为可转债，只调用相应的composable
        if (isCb.value) {
          cbRealtimeKline.resubscribe(props.symbol, market.value, name)
        } else {
          stockRealtimeKline.resubscribe(props.symbol, market.value, name)
        }
      }
      // 注意：不在这里立即渲染图表
      // 当WebSocket数据到达后，watch会监听到chartBars的变化并自动重新渲染
    } else {
      // 如果没有启用实时数据，使用HTTP接口获取数据
      if (props.symbol) {
        // 确保所有参数都是字符串类型，使用默认值处理可能的 undefined
        emit('fetch-kline', props.symbol, market.value, name, props.kAdjust || 'none')
      }
      // 注意：HTTP数据更新后，watch会监听到props.bars的变化并自动重新渲染
    }
  }

  function resizeKline() {
    kChart?.resize()
  }

  // 监听数据变化时重绘 - 优化版本
  // 监听chartBars、localKCategory、isDark、wsBars和chartName的变化
  watch([chartBars, localKCategory, () => props.isDark, () => props.bars, wsBars, chartName], () => {
    // 使用防抖优化，避免频繁重绘
    if (watchDataChangeDebounceTimer) {
      clearTimeout(watchDataChangeDebounceTimer)
    }
        watchDataChangeDebounceTimer = window.setTimeout(() => {
          if (klineRef.value) {
            const updatedProps = { ...props, bars: chartBars.value, name: chartName.value }
            const result = renderKline({ kChart, klineRef: klineRef.value, props: updatedProps, localKCategory: localKCategory.value, isDark: props.isDark || false })
            kChart = result.kChart
          }
        }, 50) // 50ms防抖延迟，与股票K线图保持一致
  }, { deep: true })

  // 在组件挂载后确保ECharts实例初始化
  onMounted(() => {
    window.addEventListener('resize', resizeKline)
      // 确保在组件挂载后初始化图表
      setTimeout(() => {
        const updatedProps = { ...props, bars: chartBars.value, name: chartName.value }
        const result = renderKline({ kChart, klineRef: klineRef.value, props: updatedProps, localKCategory: localKCategory.value, isDark: props.isDark || false })
        kChart = result.kChart
      }, 0)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resizeKline)
    if (kChart) {
      kChart.dispose()
      kChart = null
    }
    
    // 清理防抖定时器
    if (watchDataChangeDebounceTimer) {
      clearTimeout(watchDataChangeDebounceTimer)
      watchDataChangeDebounceTimer = null
    }
  })

  return {
    localKCategory,
    klineRef,
    onCategoryChange,
    renderKline: () => {
      const updatedProps = { ...props, bars: chartBars.value, name: chartName.value }
      const result = renderKline({ kChart, klineRef: klineRef.value, props: updatedProps, localKCategory: localKCategory.value, isDark: props.isDark || false })
      kChart = result.kChart
    },
    // 返回WebSocket状态
    chartBars,
    wsBars,
    wsLoading,
    wsError,
    wsConnected,
    enableRealtime
  }
}