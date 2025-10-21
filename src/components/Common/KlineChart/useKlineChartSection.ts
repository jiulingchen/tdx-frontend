import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { renderKline } from '@/modules/market/klineChart/chartRenderer'
import type { KlineChartProps, KlineChartEmits } from './types'

export function useKlineChartSection(props: KlineChartProps, emit: KlineChartEmits) {
  // 响应式状态
  const localKCategory = ref(props.kCategory)
  const klineRef = ref<HTMLDivElement | null>(null)
  let kChart: echarts.ECharts | null = null
  // 添加防抖定时器
  let watchDataChangeDebounceTimer: number | null = null

  // 监听props变化
  watch(() => props.kCategory, (newVal) => {
    localKCategory.value = newVal
  })

  // 方法
  const onCategoryChange = (name: string) => {
    emit('update:kCategory', name as any)
    // 确保 props.symbol 存在再调用 emit
    if (props.symbol) {
      // 从props中获取市场参数，通过一个更准确的方式确定市场
      // 如果name包含市场信息，则使用它，否则默认为SZ
      let market = 'SZ'
      if (props.name) {
        if (props.name.includes('沪市')) {
          market = 'SH'
        } else if (props.name.includes('深市')) {
          market = 'SZ'
        }
      }
      // 如果还是默认值，尝试从symbol推断市场
      if (market === 'SZ' && props.symbol) {
        // 上海交易所的股票代码通常以6开头
        if (props.symbol.startsWith('6')) {
          market = 'SH'
        }
      }
      // 确保所有参数都是字符串类型，使用默认值处理可能的 undefined
      emit('fetch-kline', props.symbol, market, name, props.kAdjust || 'none')
    }
  }

  function resizeKline() {
    kChart?.resize()
  }

  // 监听数据变化时重绘 - 优化版本
  watch([() => props.bars, () => props.isDark], () => {
    // 使用防抖优化，避免频繁重绘
    if (watchDataChangeDebounceTimer) {
      clearTimeout(watchDataChangeDebounceTimer)
    }
    watchDataChangeDebounceTimer = window.setTimeout(() => {
      const result = renderKline({ kChart, klineRef: klineRef.value, props, localKCategory: localKCategory.value, isDark: props.isDark || false })
      kChart = result.kChart
    }, 50) // 50ms防抖延迟，与股票K线图保持一致
  }, { deep: true })

  // 在组件挂载后确保ECharts实例初始化
  onMounted(() => {
    window.addEventListener('resize', resizeKline)
    // 确保在组件挂载后初始化图表
    setTimeout(() => {
      const result = renderKline({ kChart, klineRef: klineRef.value, props, localKCategory: localKCategory.value, isDark: props.isDark || false })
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
      const result = renderKline({ kChart, klineRef: klineRef.value, props, localKCategory: localKCategory.value, isDark: props.isDark || false })
      kChart = result.kChart
    }
  }
}