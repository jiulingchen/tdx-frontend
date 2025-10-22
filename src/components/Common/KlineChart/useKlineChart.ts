import { ref, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { renderKline as renderKlineFunction } from '@/modules/market/klineChart/chartRenderer'

export function useKlineChart(props: any, emit: any) {
  // 响应式状态
  const localKCategory = ref(props.kCategory)
  const isChartReady = ref(false)

  // 图表实例引用
  let kChart: echarts.ECharts | null = null
  let chartRef: HTMLDivElement | null = null
  let renderPending = false

  // 方法
  const onCategoryChange = (name: string) => {
    emit('update:kCategory', name)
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

  // 渲染K线图
  const renderKlineFunc = (klineRef: HTMLDivElement | null = null) => {
    console.log('开始渲染K线图', { 
      hasChartRef: !!klineRef, 
      hasProps: !!props,
      symbol: props.symbol,
      barsLength: props.bars ? props.bars.length : 0
    });
    
    // 保存图表引用
    if (klineRef) {
      chartRef = klineRef
    }
    
    // 确保有有效的DOM元素
    if (!chartRef) {
      console.log('没有有效的图表引用');
      return
    }
    
    // 防止重复渲染
    if (renderPending) {
      console.log('渲染正在进行中，跳过重复渲染');
      return
    }
    
    renderPending = true
    
    // 检查DOM元素尺寸
    if (chartRef.clientWidth === 0 || chartRef.clientHeight === 0) {
      console.log('图表容器尺寸为0，等待下一帧再尝试');
      // DOM元素尺寸为0，等待下一帧再尝试
      requestAnimationFrame(() => {
        renderPending = false
        renderKlineFunc(chartRef)
      });
      return
    }
    
    // 调用实际的渲染逻辑
    console.log('调用渲染函数');
    const result = renderKlineFunction({
      kChart,
      klineRef: chartRef,
      props,
      localKCategory: localKCategory.value,
      isDark: props.isDark || false
    })

    // 更新图表实例
    kChart = result.kChart
    isChartReady.value = true
    renderPending = false
    
    console.log('K线图渲染完成', { isChartReady: isChartReady.value });
  }

  // 调整图表大小
  const resizeChartFunc = () => {
    if (kChart) {
      try {
        kChart.resize()
      } catch (error) {
        // 忽略调整大小时的错误
      }
    }
  }

  // 组件卸载时清理资源
  onUnmounted(() => {
    if (kChart) {
      try {
        kChart.dispose()
      } catch (error) {
        // 忽略处置错误
      }
      kChart = null
    }
  })

  return {
    localKCategory,
    isChartReady,
    onCategoryChange,
    renderKline: renderKlineFunc,
    resizeChart: resizeChartFunc
  }
}