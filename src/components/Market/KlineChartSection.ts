import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import type { IndicatorConfig } from '../../types/indicator'

interface Props {
  symbol?: string
  name?: string
  kCategory?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'
  kAdjust?: 'none' | 'qfq' | 'hfq'
  ind?: IndicatorConfig
  bars?: any[]
  isDark?: boolean
  // 添加主图均值线显示控制属性
  showMainMA?: boolean
}

interface Emits {
  (e: 'update:kCategory', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void
  (e: 'update:ind', value: IndicatorConfig): void
  (e: 'fetch-kline', symbol: string, market: string, category: string, adjust: string): void
  // 添加主图均值线显示控制事件
  (e: 'update:showMainMA', value: boolean): void
}

export function useKlineChartSection(props: Props, emit: (e: any, ...args: any[]) => void) {
  // 响应式状态
  const localKCategory = ref(props.kCategory)
  const localInd = ref({
    ma: { enabled: true, p1: 5, p2: 10, p3: 20, p4: 60 },
    ema: { enabled: false, p: 20 },
    boll: { enabled: false, p: 20, k: 2 },
    macd: { enabled: false, fast: 12, slow: 26, signal: 9 },
    rsi: { enabled: false, p: 14 },
    ...(props.ind ? JSON.parse(JSON.stringify(props.ind)) : {})
  })
  // 添加主图均值线显示控制状态
  const localShowMainMA = ref(props.showMainMA)
  const klineRef = ref<HTMLDivElement | null>(null)
  let kChart: echarts.ECharts | null = null

  // 监听props变化
  watch(() => props.kCategory, (newVal) => {
    localKCategory.value = newVal
  })

  watch(() => props.ind, (newVal) => {
    if (newVal) {
      localInd.value = {
        ma: { enabled: true, p1: 5, p2: 10, p3: 20, p4: 60 },
        ema: { enabled: false, p: 20 },
        boll: { enabled: false, p: 20, k: 2 },
        macd: { enabled: false, fast: 12, slow: 26, signal: 9 },
        rsi: { enabled: false, p: 14 },
        ...JSON.parse(JSON.stringify(newVal))
      }
    }
  }, { deep: true })

  // 监听主图均值线显示属性变化
  watch(() => props.showMainMA, (newVal) => {
    localShowMainMA.value = newVal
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

  // 添加主图均值线显示控制方法
  const onMainMAChange = (value: boolean) => {
    emit('update:showMainMA', value)
  }

  const onIndChange = () => {
    emit('update:ind', localInd.value)
  }

  const handleIndicatorCommand = (command: string) => {
    // 处理指标命令
    console.log('Indicator command:', command)
  }

  function resizeKline() {
    kChart?.resize()
  }

  // 定义缺口数据类型
  interface GapData {
    startIndex: number
    endIndex: number
    low: number
    high: number
    type: 'up' | 'down'
  }

  function renderKline() {
    // 修复条件判断，确保在有symbol和bars时才渲染
    if (!props.symbol || !props.bars || props.bars.length === 0) return

    if (klineRef.value && !kChart) {
      kChart = echarts.init(klineRef.value)
    }
    
    // 只有在kChart存在时才设置选项
    if (!kChart) return
    
    const dates = props.bars.map((b: any) => b.time)
    const opens = props.bars.map((b: any) => b.open)
    const highs = props.bars.map((b: any) => b.high)
    const lows = props.bars.map((b: any) => b.low)
    const closes = props.bars.map((b: any) => b.close)
    // ECharts K线图数据顺序为 [open, close, lowest, highest]
    const ohlc = props.bars.map((b: any) => [b.open, b.close, b.low, b.high])
    const vols = props.bars.map((b: any) => b.volume)

    // 统一格式化，根据周期切换格式
    const formatDateOut = (d: Date, withTime: boolean) => {
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const da = String(d.getDate()).padStart(2, '0')
      if (!withTime) return `${y}-${m}-${da}`
      const hh = String(d.getHours()).padStart(2, '0')
      const mm = String(d.getMinutes()).padStart(2, '0')
      return `${y}-${m}-${da} ${hh}:${mm}`
    }
    // 确保 localKCategory.value 是 string 类型，使用默认值 'day' 处理可能的 undefined
    const isMinuteCategory = ['1m','5m','15m','30m','60m'].includes(localKCategory.value || 'day')
    const formatDateLabel = (val: any): string => {
      const withTime = isMinuteCategory
      if (typeof val === 'string') {
        // 常见格式：'YYYY-MM-DD' 或 含时间字符串
        const d = new Date(val)
        if (!Number.isNaN(d.getTime())) return formatDateOut(d, withTime)
        // 无法解析则尽量截取
        if (!withTime) return val.slice(0, 10)
        return val.length >= 16 ? val.slice(0, 16) : val
      }
      if (typeof val === 'number') {
        const d = new Date(val)
        return Number.isNaN(d.getTime()) ? String(val) : formatDateOut(d, withTime)
      }
      return String(val)
    }

    // 指标计算
    // 这里应该调用独立的指标计算函数
    // 为简化示例，我们使用简化的计算
    const ma5 = closes.map((c: number, i: number) => i >= 4 ? c : null)
    const ma10 = closes.map((c: number, i: number) => i >= 9 ? c : null)
    const ma20 = closes.map((c: number, i: number) => i >= 19 ? c : null)
    const ma60 = closes.map((c: number, i: number) => i >= 59 ? c : null)

    // 缺口数据计算（优化版）
    const gapSeriesData: GapData[] = []
    for (let i = 1; i < props.bars.length; i++) {
      const prevBar = props.bars[i - 1]
      const currentBar = props.bars[i]
      
      // 向上缺口：当前K线的最低价高于前一根K线的最高价
      if (currentBar.low > prevBar.high) {
        // 向右延展缺口区域，直到有价格填补缺口
        let endIndex = props.bars.length - 1  // 默认延展到最后一根K线
        // 初始的缺口上下限
        let gapLow = prevBar.high
        let gapHigh = currentBar.low
        
        // 向右延展缺口区域直到找到一个K线的最低价低于或等于前一个K线的最高价
        for (let j = i + 1; j < props.bars.length; j++) {
          // 如果当前K线的最低价低于或等于前一个K线的最高价，则缺口被填补
          if (props.bars[j].low <= prevBar.high) {
            endIndex = j - 1  // 缺口结束于前一根K线
            break
          }
        }
        
        gapSeriesData.push({
          startIndex: i - 1,
          endIndex: endIndex,
          low: gapLow,
          high: gapHigh,
          type: 'up'
        })
      }
      // 向下缺口：当前K线的最高价低于前一根K线的最低价
      else if (currentBar.high < prevBar.low) {
        // 向右延展缺口区域，直到有价格填补缺口
        let endIndex = props.bars.length - 1  // 默认延展到最后一根K线
        // 初始的缺口上下限
        let gapLow = currentBar.high
        let gapHigh = prevBar.low
        
        // 向右延展缺口区域直到找到一个K线的最高价高于或等于前一个K线的最低价
        for (let j = i + 1; j < props.bars.length; j++) {
          // 如果当前K线的最高价高于或等于前一个K线的最低价，则缺口被填补
          if (props.bars[j].high >= prevBar.low) {
            endIndex = j - 1  // 缺口结束于前一根K线
            break
          }
        }
        
        gapSeriesData.push({
          startIndex: i - 1,
          endIndex: endIndex,
          low: gapLow,
          high: gapHigh,
          type: 'down'
        })
      }
    }

    const textColor = props.isDark ? '#cfd3dc' : '#666'
    // 使用纯色背景
    const gridBg = '#ffffff'
    const splitLine = props.isDark ? '#2c2f36' : '#e5e7eb'
    // 使用纯色面板背景
    const panelFillA = '#ffffff'
    const panelFillB = '#f8f9fa'
    const axisBorder = props.isDark ? '#3a3f46' : '#dcdfe6'
    const upColor = props.isDark ? '#f44e4e' : '#ef5350'
    const downColor = props.isDark ? '#26a69a' : '#26a69a'

    const series: any[] = []
    // 主图K线
    const candlestickSeries: any = { 
      type: 'candlestick', 
      data: ohlc, 
      name: 'K线', 
      xAxisIndex: 0, 
      yAxisIndex: 0, 
      itemStyle: { 
        color: upColor, 
        color0: downColor, 
        borderColor: upColor, 
        borderColor0: downColor 
      }
    }
    
    // 添加缺口标记区域
    if (gapSeriesData.length > 0) {
      const markAreas: any[] = []
      for (let i = 0; i < gapSeriesData.length; i++) {
        const gap = gapSeriesData[i]
        // 确保缺口区域覆盖整个K线柱，从startIndex到endIndex
        markAreas.push([
          {
            xAxis: gap.startIndex,
            yAxis: gap.low
          },
          {
            xAxis: gap.endIndex,
            yAxis: gap.high
          }
        ])
      }
      
      candlestickSeries.markArea = {
        data: markAreas,
        itemStyle: {
          color: 'rgba(128, 128, 128, 0.25)', // 灰色半透明，符合用户偏好
          borderColor: 'rgba(128, 128, 128, 0.5)',
          borderWidth: 1,
          borderType: 'solid'
        },
        emphasis: {
          itemStyle: {
            color: 'rgba(128, 128, 128, 0.35)',
            borderColor: 'rgba(128, 128, 128, 0.7)',
            borderWidth: 1
          }
        },
        blur: {
          itemStyle: {
            color: 'rgba(128, 128, 128, 0.2)'
          }
        },
        silent: false // 允许交互
      }
    }
    
    series.push(candlestickSeries)
    
    // 覆盖指标 - 仅当启用主图均值线时才显示
    if (localShowMainMA.value && localInd.value.ma?.enabled) {
      series.push({ 
        type: 'line', 
        data: ma5, 
        name: `MA${localInd.value.ma.p1}`, 
        xAxisIndex: 0, 
        yAxisIndex: 0, 
        showSymbol: false, 
        smooth: true,
        animation: false
      })
      series.push({ 
        type: 'line', 
        data: ma10, 
        name: `MA${localInd.value.ma.p2}`, 
        xAxisIndex: 0, 
        yAxisIndex: 0, 
        showSymbol: false, 
        smooth: true,
        animation: false
      })
      series.push({ 
        type: 'line', 
        data: ma20, 
        name: `MA${localInd.value.ma.p3}`, 
        xAxisIndex: 0, 
        yAxisIndex: 0, 
        showSymbol: false, 
        smooth: true,
        animation: false
      })
      series.push({ 
        type: 'line', 
        data: ma60, 
        name: `MA${localInd.value.ma.p4}`, 
        xAxisIndex: 0, 
        yAxisIndex: 0, 
        showSymbol: false, 
        smooth: true,
        animation: false
      })
    }
    
    // 成交量
    series.push({ 
      type: 'bar', 
      data: vols, 
      name: '成交量', 
      xAxisIndex: 1, 
      yAxisIndex: 1, 
      itemStyle: { 
        color: props.isDark ? '#4b5563' : '#91cc75' 
      },
      animation: false
    })

    kChart?.setOption({
      animation: false,
      legend: { show: false },
      axisPointer: {
        link: [{ xAxisIndex: 'all' }],
        label: { backgroundColor: '#777' }
      },
      tooltip: { 
        trigger: 'axis',
        formatter: function (params: any) {
          // 检查是否有缺口信息需要显示
          let tooltipContent = ''
          if (params && params.length > 0) {
            // 添加默认的K线信息
            tooltipContent = params[0].name + '<br/>'
            for (let i = 0; i < params.length; i++) {
              const param = params[i]
              if (param.seriesName === 'K线') {
                // K线数据格式化
                const data = param.data
                // debugger
                if (data && Array.isArray(data) && data.length >= 4) {
                  // ECharts K线图数据顺序为 [open, close, lowest, highest]
                  // 确保所有数据都转换为数字类型
                  const open = Number(data[1]);
                  const close = Number(data[2]);
                  const lowest = Number(data[3]);
                  const highest = Number(data[4]);
                  
                  // 验证数据是否有效
                  if (!isNaN(open) && !isNaN(close) && !isNaN(lowest) && !isNaN(highest) &&
                      isFinite(open) && isFinite(close) && isFinite(lowest) && isFinite(highest)) {
                    tooltipContent += '开盘: ' + open.toFixed(2) + '<br/>'
                    tooltipContent += '收盘: ' + close.toFixed(2) + '<br/>'
                    tooltipContent += '最低: ' + lowest.toFixed(2) + '<br/>'
                    tooltipContent += '最高: ' + highest.toFixed(2) + '<br/>'
                  } else {
                    tooltipContent += '开盘: --<br/>'
                    tooltipContent += '收盘: --<br/>'
                    tooltipContent += '最低: --<br/>'
                    tooltipContent += '最高: --<br/>'
                  }
                } else {
                  tooltipContent += '开盘: --<br/>'
                  tooltipContent += '收盘: --<br/>'
                  tooltipContent += '最低: --<br/>'
                  tooltipContent += '最高: --<br/>'
                }
              } else {
                tooltipContent += param.marker + param.seriesName + ': ' + param.value + '<br/>'
              }
            }
          }
          return tooltipContent
        }
      },
      // 为各子图增加垂直间距与边框，形成明显的面板分区
      grid: [
        { 
          left: 56, 
          right: 20, 
          top: 42, 
          height: '44%', 
          containLabel: false, 
          show: true, 
          borderColor: axisBorder, 
          borderWidth: 1, 
          backgroundColor: panelFillA,
          z: 1
        },
        { 
          left: 56, 
          right: 20, 
          top: '54%', 
          height: '12%', 
          containLabel: false, 
          show: true, 
          borderColor: axisBorder, 
          borderWidth: 1, 
          backgroundColor: panelFillB,
          z: 1
        }
      ],
      xAxis: [
        { 
          type: 'category', 
          data: dates, 
          boundaryGap: true, 
          axisLabel: { 
            hideOverlap: true, 
            color: textColor, 
            formatter: (v: any) => formatDateLabel(v) 
          }, 
          axisLine: { 
            lineStyle: { 
              color: axisBorder, 
              width: 1 
            } 
          },
          axisPointer: {
            type: 'line',
            lineStyle: {
              color: '#777'
            }
          }
        },
        { 
          type: 'category', 
          data: dates, 
          boundaryGap: true, 
          gridIndex: 1, 
          axisLabel: { 
            hideOverlap: true, 
            color: textColor, 
            formatter: (v: any) => formatDateLabel(v) 
          }, 
          axisLine: { 
            lineStyle: { 
              color: axisBorder, 
              width: 1 
            } 
          },
          axisPointer: {
            type: 'line',
            lineStyle: {
              color: '#777'
            }
          }
        }
      ],
      yAxis: [
        { 
          type: 'value', 
          scale: true, 
          axisLabel: { 
            color: textColor 
          }, 
          axisLine: { 
            lineStyle: { 
              color: axisBorder, 
              width: 1 
            } 
          }, 
          splitLine: { 
            lineStyle: { 
              color: splitLine, 
              type: 'dashed' 
            } 
          }, 
          splitArea: { 
            show: true, 
            areaStyle: { 
              color: [panelFillA, panelFillB] 
            } 
          }
        },
        { 
          type: 'value', 
          gridIndex: 1, 
          axisLabel: { 
            color: textColor 
          }, 
          axisLine: { 
            lineStyle: { 
              color: axisBorder, 
              width: 1 
            } 
          }, 
          splitLine: { 
            lineStyle: { 
              color: splitLine 
            } 
          }, 
          splitArea: { 
            show: true, 
            areaStyle: { 
              color: [panelFillA, panelFillB] 
            } 
          }
        }
      ],
      dataZoom: [
        { 
          type: 'inside', 
          xAxisIndex: [0, 1],
          disabled: false
        },
        { 
          type: 'slider', 
          xAxisIndex: [0, 1], 
          bottom: 14,
          disabled: false
        }
      ],
      series,
      backgroundColor: gridBg
    }, true) // 使用 notMerge: true 确保完全重新渲染
    kChart?.resize()
  }

  // 生命周期
  onMounted(() => {
    window.addEventListener('resize', resizeKline)
    if (kChart && klineRef.value) {
      kChart.resize()
    }
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resizeKline)
    if (kChart) {
      kChart.dispose()
      kChart = null
    }
  })

  // 监听数据变化时重绘
  watch([() => props.bars, () => props.isDark], () => {
    renderKline()
  }, { deep: true })

  return {
    localKCategory,
    localInd,
    localShowMainMA,
    klineRef,
    onCategoryChange,
    onMainMAChange,
    onIndChange,
    handleIndicatorCommand,
    renderKline
  }
}