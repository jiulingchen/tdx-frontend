// K线图表相关组合式函数
import {onMounted, onUnmounted, ref} from 'vue'
import type {EChartsType} from 'echarts'
import * as echarts from 'echarts'
import {serviceRegistry, SERVICE_KEYS, type IBarStore} from '@/core'

export function useKlineChart(symbol: string) {
  // 通过依赖注入获取BarStore服务，避免直接依赖
  const barStore = serviceRegistry.get<IBarStore>(SERVICE_KEYS.BAR_STORE)
  if (!barStore) {
    throw new Error('BarStore服务未注册')
  }
  
  // 使用动态导入获取指标计算函数，避免直接依赖
  let calculateBOLL: any = null
  let calculateEMA: any = null
  let calculateSMA: any = null
  
  // 初始化指标计算函数（通过动态导入，避免直接依赖）
  onMounted(async () => {
    const indicatorCalculationsModule = await import('@/modules/market/utils/indicatorCalculations').catch(() => null)
    if (indicatorCalculationsModule) {
      calculateBOLL = indicatorCalculationsModule.calculateBOLL
      calculateEMA = indicatorCalculationsModule.calculateEMA
      calculateSMA = indicatorCalculationsModule.calculateSMA
    }
  })
  const chartRef = ref<HTMLElement | null>(null)
  let chartInstance: EChartsType | null = null

  // 初始化图表
  const initChart = () => {
    if (chartRef.value) {
      chartInstance = echarts.init(chartRef.value)
      window.addEventListener('resize', handleResize)
    }
  }

  // 渲染图表
  const renderChart = async (period: string = 'day') => {
    if (!chartInstance) return

    // 获取K线数据（通过依赖注入获取，避免直接依赖）
    const barsResult = await barStore.fetchBars(symbol, 'SH', period, 100).catch(() => ({ bars: [] }))
    const bars = barsResult.bars || []

    // 计算技术指标（使用可选链，避免未初始化时出错）
    const sma5 = calculateSMA ? calculateSMA(bars, 5) : []
    const sma10 = calculateSMA ? calculateSMA(bars, 10) : []
    const sma20 = calculateSMA ? calculateSMA(bars, 20) : []
    const ema12 = calculateEMA ? calculateEMA(bars, 12) : []
    const boll = calculateBOLL ? calculateBOLL(bars, 20, 2) : { upper: [], middle: [], lower: [] }
    // const macd = calculateMACD(bars, 12, 26, 9)
    // const rsi6 = calculateRSI(bars, 6)
    // const rsi12 = calculateRSI(bars, 12)
    // const rsi24 = calculateRSI(bars, 24)

    // 准备图表数据
    const dates = bars.map((bar) => bar.time)
    const volumes = bars.map((bar) => bar.volume)

    // 图表配置
    const option = {
      title: {
        text: `${symbol} ${period} K线图`,
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross'
        }
      },
      legend: {
        data: ['日K', 'MA5', 'MA10', 'MA20', 'EMA12', 'BOLL Upper', 'BOLL Middle', 'BOLL Lower'],
        top: 30
      },
      grid: [
        {
          left: '10%',
          right: '10%',
          height: '60%'
        },
        {
          left: '10%',
          right: '10%',
          top: '75%',
          height: '15%'
        }
      ],
      xAxis: [
        {
          type: 'category',
          data: dates,
          scale: true,
          boundaryGap: false,
          axisLine: { onZero: false },
          splitLine: { show: false },
          splitNumber: 20,
          min: 'dataMin',
          max: 'dataMax'
        },
        {
          type: 'category',
          gridIndex: 1,
          data: dates,
          scale: true,
          boundaryGap: false,
          axisLine: { onZero: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          splitNumber: 20,
          min: 'dataMin',
          max: 'dataMax'
        }
      ],
      yAxis: [
        {
          scale: true,
          splitArea: {
            show: true
          }
        },
        {
          scale: true,
          gridIndex: 1,
          splitNumber: 2,
          axisLabel: { show: false },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { show: false }
        }
      ],
      dataZoom: [
        {
          type: 'inside',
          xAxisIndex: [0, 1],
          start: 50,
          end: 100
        },
        {
          show: true,
          xAxisIndex: [0, 1],
          type: 'slider',
          top: '90%',
          start: 50,
          end: 100
        }
      ],
      series: [
        {
          name: '日K',
          type: 'candlestick',
          data: bars.map((bar) => [bar.open, bar.close, bar.low, bar.high]),
          itemStyle: {
            color: '#ef232a',
            color0: '#14b143',
            borderColor: '#ef232a',
            borderColor0: '#14b143'
          }
        },
        {
          name: 'MA5',
          type: 'line',
          data: sma5,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1
          }
        },
        {
          name: 'MA10',
          type: 'line',
          data: sma10,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1
          }
        },
        {
          name: 'MA20',
          type: 'line',
          data: sma20,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1
          }
        },
        {
          name: 'EMA12',
          type: 'line',
          data: ema12,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1,
            color: '#ff7f00'
          }
        },
        {
          name: 'BOLL Upper',
          type: 'line',
          data: boll.upper,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1,
            color: '#ff0000'
          }
        },
        {
          name: 'BOLL Middle',
          type: 'line',
          data: boll.middle,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1,
            color: '#0000ff'
          }
        },
        {
          name: 'BOLL Lower',
          type: 'line',
          data: boll.lower,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 1,
            color: '#00ff00'
          }
        },
        {
          name: 'Volume',
          type: 'bar',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: volumes
        }
      ]
    }

    chartInstance.setOption(option, true)
  }

  // 处理窗口大小调整
  const handleResize = () => {
    if (chartInstance) {
      chartInstance.resize()
    }
  }

  // 销毁图表
  const destroyChart = () => {
    if (chartInstance) {
      chartInstance.dispose()
      window.removeEventListener('resize', handleResize)
      chartInstance = null
    }
  }

  // 生命周期钩子
  onMounted(() => {
    initChart()
  })

  onUnmounted(() => {
    destroyChart()
  })

  return {
    chartRef,
    initChart,
    renderChart,
    destroyChart
  }
}
