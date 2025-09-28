import { ref } from 'vue'
import { renderKline as renderKlineFunction } from '../klineChart/chartRenderer'

export function useKlineChart(props: any, emit: any) {
  // 响应式状态
  const localKCategory = ref(props.kCategory)
  const isChartReady = ref(false)

  // 图表实例引用
  let kChart: any = null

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
    // 调用实际的渲染逻辑
    const result = renderKlineFunction({
      kChart,
      klineRef: klineRef || null,
      props,
      localKCategory: localKCategory.value,
      isDark: props.isDark || false
    });

    // 更新图表实例
    kChart = result.kChart;
    isChartReady.value = true;
  }

  // 调整图表大小
  const resizeChartFunc = () => {
    if (kChart) {
      try {
        kChart.resize();
      } catch (error) {
        console.error('调整图表大小失败:', error);
      }
    }
  }

  return {
    localKCategory,
    isChartReady,
    onCategoryChange,
    renderKline: renderKlineFunc,
    resizeChart: resizeChartFunc
  }
}
