import { onBeforeUnmount, onMounted, ref, watch, computed } from 'vue'
import * as echarts from 'echarts'
import type { KlineChartProps, KlineChartEmits } from './types'
import type { Schemas } from '@/types/generated/api-types'
// 直接同步导入 composables，因为 composables 必须在 setup 的同步上下文中调用才能注册生命周期钩子
// 虽然直接导入，但 composables 内部已经使用了依赖注入，所以不会造成强耦合
import { useRealtimeKline } from '@/modules/market/composables/useRealtimeKline'
import { useCbRealtimeKline } from '@/modules/cb/composables/useCbRealtimeKline'
import { useEtfRealtimeKline } from '@/modules/etf/composables/useEtfRealtimeKline'

type Bar = Schemas.Bar

export function useKlineChartSection(props: KlineChartProps, emit: KlineChartEmits) {
  // 使用动态导入获取 renderKline 函数，避免直接依赖
  let renderKline: any = null
  
  // 初始化 renderKline 函数（通过动态导入，避免直接依赖）
  onMounted(async () => {
    const chartRendererModule = await import('@/modules/market/klineChart/chartRenderer').catch(() => null)
    if (chartRendererModule?.renderKline) {
      renderKline = chartRendererModule.renderKline
    }
  })
  // 响应式状态
  const localKCategory = ref(props.kCategory)
  const klineRef = ref<HTMLDivElement | null>(null)
  let kChart: echarts.ECharts | null = null
  // 添加防抖定时器
  let watchDataChangeDebounceTimer: number | null = null
  let categoryChangeTimer: ReturnType<typeof setTimeout> | null = null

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
      // ETF代码：上交所ETF代码以510-518、588开头，深交所ETF代码以159开头
      else if (props.symbol.startsWith('510') || props.symbol.startsWith('511') || 
               props.symbol.startsWith('512') || props.symbol.startsWith('513') ||
               props.symbol.startsWith('515') || props.symbol.startsWith('516') ||
               props.symbol.startsWith('517') || props.symbol.startsWith('518') ||
               props.symbol.startsWith('588')) {
        market = 'SH'
      }
      else if (props.symbol.startsWith('159')) {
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

  // 判断是否为ETF（ETF代码以510-518、588、159开头）
  const isEtf = computed(() => {
    if (!props.symbol) return false
    return props.symbol.startsWith('510') || props.symbol.startsWith('511') || 
           props.symbol.startsWith('512') || props.symbol.startsWith('513') ||
           props.symbol.startsWith('515') || props.symbol.startsWith('516') ||
           props.symbol.startsWith('517') || props.symbol.startsWith('518') ||
           props.symbol.startsWith('588') || props.symbol.startsWith('159')
  })

  // 使用WebSocket实时K线数据
  const enableRealtime = computed(() => !!(props.enableRealtime && props.symbol))
  
  // 根据是否为可转债或ETF，选择不同的composable
  // 创建一个ref来存储enabled状态
  const enabled = computed(() => enableRealtime.value)
  
  // 将kCategory转换为ETF服务需要的category格式
  const mapCategoryToEtf = (kCategory?: string): string => {
    if (!kCategory) return '1m'
    // ETF服务使用 '1m', '5m', '15m', '30m', '60m', 'day', 'week', 'month'
    return kCategory
  }
  
  // 在 setup 的顶层同步调用 composables
  const stockRealtimeKline = useRealtimeKline({
    symbol: props.symbol || '',
    market: market.value,
    period: props.kCategory || 'day',
    enabled: enabled.value && !isCb.value && !isEtf.value
  })
  
  const cbRealtimeKline = useCbRealtimeKline({
    symbol: props.symbol || '',
    market: market.value,
    period: props.kCategory || 'day',
    enabled: enabled.value && isCb.value
  })
  
  const etfRealtimeKline = useEtfRealtimeKline({
    symbol: props.symbol || '',
    market: market.value,
    category: mapCategoryToEtf(props.kCategory),
    enabled: enabled.value && isEtf.value
  })

  // 监听enabled变化，动态启用/禁用ETF实时K线
  watch(() => enabled.value && isEtf.value, (newEnabled, oldEnabled) => {
    if (etfRealtimeKline && newEnabled !== oldEnabled) {
      etfRealtimeKline.setEnabled(newEnabled)
    }
  })

  // 统一接口 - 根据类型选择不同的composable
  const wsBars = computed(() => {
    if (isEtf.value && etfRealtimeKline && etfRealtimeKline.bars) {
      return etfRealtimeKline.bars.value
    }
    if (isCb.value && cbRealtimeKline && cbRealtimeKline.bars) {
      return cbRealtimeKline.bars.value
    }
    if (!isCb.value && !isEtf.value && stockRealtimeKline && stockRealtimeKline.bars) {
      return stockRealtimeKline.bars.value
    }
    return []
  })
  
  // 获取WebSocket返回的名称
  const wsName = computed(() => {
    if (isEtf.value && etfRealtimeKline && etfRealtimeKline.name) {
      return etfRealtimeKline.name.value
    }
    if (isCb.value && cbRealtimeKline && cbRealtimeKline.name) {
      return cbRealtimeKline.name.value
    }
    if (!isCb.value && !isEtf.value && stockRealtimeKline && stockRealtimeKline.name) {
      return stockRealtimeKline.name.value
    }
    return undefined
  })
  
  // 最终使用的名称：优先使用WebSocket返回的，否则使用props.name
  const chartName = computed(() => {
    return wsName.value || props.name
  })
  
  const wsLoading = computed(() => {
    if (isEtf.value && etfRealtimeKline && etfRealtimeKline.loading) {
      return etfRealtimeKline.loading.value
    }
    if (isCb.value && cbRealtimeKline && cbRealtimeKline.loading) {
      return cbRealtimeKline.loading.value
    }
    if (!isCb.value && !isEtf.value && stockRealtimeKline && stockRealtimeKline.loading) {
      return stockRealtimeKline.loading.value
    }
    return false
  })
  
  const wsError = computed(() => {
    if (isEtf.value && etfRealtimeKline && etfRealtimeKline.error) {
      return etfRealtimeKline.error.value
    }
    if (isCb.value && cbRealtimeKline && cbRealtimeKline.error) {
      return cbRealtimeKline.error.value
    }
    if (!isCb.value && !isEtf.value && stockRealtimeKline && stockRealtimeKline.error) {
      return stockRealtimeKline.error.value
    }
    return null
  })
  
  const wsConnected = computed(() => {
    if (isEtf.value && etfRealtimeKline && etfRealtimeKline.wsConnected) {
      return etfRealtimeKline.wsConnected.value
    }
    if (isCb.value && cbRealtimeKline && cbRealtimeKline.wsConnected) {
      return cbRealtimeKline.wsConnected.value
    }
    if (!isCb.value && !isEtf.value && stockRealtimeKline && stockRealtimeKline.wsConnected) {
      return stockRealtimeKline.wsConnected.value
    }
    return false
  })
  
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
      // 如果WebSocket正在加载或已连接但数据为空，优先使用props.bars（HTTP数据）
      if (wsLoading.value || wsConnected.value) {
        // 优先使用HTTP数据，如果没有则使用缓存数据
        if (props.bars && props.bars.length > 0) {
          cachedBars.value = [...props.bars]
          return cachedBars.value
        }
        return cachedBars.value.length > 0 ? cachedBars.value : []
      }
    }
    
    // 如果没有启用实时数据，使用props.bars（HTTP数据）
    if (props.bars && props.bars.length > 0) {
      // 更新缓存，以便在启用实时数据时使用
      cachedBars.value = [...props.bars]
      return cachedBars.value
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

  // 监听symbol变化（添加防抖，避免频繁切换）
  let symbolChangeTimer: ReturnType<typeof setTimeout> | null = null
  let lastSymbol: string | undefined = undefined
  
  watch(() => props.symbol, (newSymbol, oldSymbol) => {
    // 检查值是否真的变化
    if (newSymbol === oldSymbol || !enableRealtime.value || !newSymbol || !oldSymbol) {
      return
    }
    
    // 清除之前的防抖定时器
    if (symbolChangeTimer) {
      clearTimeout(symbolChangeTimer)
      symbolChangeTimer = null
    }
    
    // 防抖：延迟处理，避免频繁切换
    symbolChangeTimer = setTimeout(() => {
      // 再次检查值是否变化（防止在延迟期间值又变回去了）
      if (props.symbol !== lastSymbol && props.symbol && lastSymbol) {
        lastSymbol = props.symbol
        
        // symbol变化时，先关闭旧连接，清空旧数据和缓存，再建立新连接
        // 清空缓存数据，避免显示旧symbol的数据
        cachedBars.value = []
        
        if (isEtf.value && etfRealtimeKline) {
          // ETF: 先取消订阅关闭旧连接，清空旧数据
          etfRealtimeKline.unsubscribe()
          if (etfRealtimeKline.bars) {
            etfRealtimeKline.bars.value = []
          }
          // 更新参数并重新订阅（会先关闭旧连接，再建立新连接）
          setTimeout(() => {
            etfRealtimeKline.updateParams(props.symbol, market.value, mapCategoryToEtf(props.kCategory || 'day'))
          }, 100)
        } else if (isCb.value && cbRealtimeKline) {
          // CB: 先清空旧数据，然后resubscribe（会先unsubscribe关闭旧连接，再subscribe建立新连接）
          if (cbRealtimeKline.bars) {
            cbRealtimeKline.bars.value = []
          }
          cbRealtimeKline.resubscribe(props.symbol, market.value, props.kCategory || 'day')
        } else if (stockRealtimeKline) {
          // Stock: 先清空旧数据，然后resubscribe（会先unsubscribe关闭旧连接，再subscribe建立新连接）
          if (stockRealtimeKline.bars) {
            stockRealtimeKline.bars.value = []
          }
          stockRealtimeKline.resubscribe(props.symbol, market.value, props.kCategory || 'day')
        }
      }
      symbolChangeTimer = null
    }, 300) // 300ms防抖，避免频繁切换
  })
  
  // 初始化lastSymbol
  onMounted(() => {
    lastSymbol = props.symbol
  })
  
  // 清理定时器
  onBeforeUnmount(() => {
    if (symbolChangeTimer) {
      clearTimeout(symbolChangeTimer)
      symbolChangeTimer = null
    }
    if (categoryChangeTimer) {
      clearTimeout(categoryChangeTimer)
      categoryChangeTimer = null
    }
  })

  // 方法
  const onCategoryChange = (name: string) => {
    localKCategory.value = name as any
    emit('update:kCategory', name as any)
    
    // 如果启用了实时数据，重新订阅WebSocket
    if (enableRealtime.value) {
      // 先关闭旧的WebSocket连接，清空旧数据和缓存，然后建立新的连接
      if (props.symbol) {
        // 清空缓存数据，避免显示旧周期的数据
        cachedBars.value = []
        
        // 添加防抖，避免频繁切换周期
        if (categoryChangeTimer) {
          clearTimeout(categoryChangeTimer)
          categoryChangeTimer = null
        }
        
        categoryChangeTimer = setTimeout(() => {
          // 根据类型调用相应的composable
          // 所有类型都先关闭旧连接，再建立新连接
          if (isEtf.value && etfRealtimeKline) {
            // ETF: updateParams内部会调用resubscribe，resubscribe会先unsubscribe再subscribe
            // 先清空旧周期的数据，避免显示错误的数据
            if (etfRealtimeKline.bars) {
              etfRealtimeKline.bars.value = []
            }
            // 更新参数并重新订阅（会先关闭旧连接，再建立新连接）
            etfRealtimeKline.updateParams(props.symbol, market.value, mapCategoryToEtf(name))
          } else if (isCb.value && cbRealtimeKline) {
            // CB: 先清空旧周期的数据，然后resubscribe（会先unsubscribe关闭旧连接，再subscribe建立新连接）
            if (cbRealtimeKline.bars) {
              cbRealtimeKline.bars.value = []
            }
            cbRealtimeKline.resubscribe(props.symbol, market.value, name)
          } else if (stockRealtimeKline) {
            // Stock: 先清空旧周期的数据，然后resubscribe（会先unsubscribe关闭旧连接，再subscribe建立新连接）
            if (stockRealtimeKline.bars) {
              stockRealtimeKline.bars.value = []
            }
            stockRealtimeKline.resubscribe(props.symbol, market.value, name)
          }
          categoryChangeTimer = null
        }, 300) // 300ms防抖，避免频繁切换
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
          if (klineRef.value && renderKline) {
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
        if (renderKline) {
          const updatedProps = { ...props, bars: chartBars.value, name: chartName.value }
          const result = renderKline({ kChart, klineRef: klineRef.value, props: updatedProps, localKCategory: localKCategory.value, isDark: props.isDark || false })
          kChart = result.kChart
        }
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
      if (renderKline) {
        const updatedProps = { ...props, bars: chartBars.value, name: chartName.value }
        const result = renderKline({ kChart, klineRef: klineRef.value, props: updatedProps, localKCategory: localKCategory.value, isDark: props.isDark || false })
        kChart = result.kChart
      }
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