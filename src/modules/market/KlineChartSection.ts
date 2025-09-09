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

// 定义缺口数据类型
interface GapData {
  startIndex: number
  endIndex: number
  low: number
  high: number
  type: 'up' | 'down'
  size: number // 缺口大小
  strength: 'weak' | 'medium' | 'strong' // 缺口强度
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
  // 添加防抖定时器
  let watchDataChangeDebounceTimer: number | null = null
  let localShowMainMADebounceTimer: number | null = null
  let mainMAChangeDebounceTimer: number | null = null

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
    console.log('props.showMainMA变化:', { old: localShowMainMA.value, new: newVal });
    localShowMainMA.value = newVal
  })

  // 监听本地主图均值线显示状态变化
  watch(localShowMainMA, (newVal) => {
    console.log('localShowMainMA变化:', newVal);
    // 当本地状态变化时重新渲染图表
    setTimeout(() => {
      renderKline()
    }, 0)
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

  // 添加主图均值线显示控制方法 - 优化版本
  const onMainMAChange = (value: boolean) => {
    if (import.meta.env.MODE === 'development') {
      console.log('主图MA开关变化:', value);
    }
    // 更新本地状态
    localShowMainMA.value = value;
    // 触发事件通知父组件状态变化
    emit('update:showMainMA', value);
    // 使用防抖优化，避免频繁重绘
    if (mainMAChangeDebounceTimer) {
      clearTimeout(mainMAChangeDebounceTimer);
    }
    mainMAChangeDebounceTimer = window.setTimeout(() => {
      renderKline();
    }, 100); // 100ms防抖延迟
  };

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

  // 根据K线周期判断是否为分钟级别
  const isMinuteLevel = (category: string): boolean => {
    return ['1m', '5m', '15m', '30m', '60m'].includes(category)
  }

  // 根据K线周期判断是否为日级别及以上
  const isDayLevelOrAbove = (category: string): boolean => {
    return ['day', 'week', 'month'].includes(category)
  }

  // 优化的缺口检测算法
  const detectGaps = (bars: any[], category: string): GapData[] => {
    if (!bars || bars.length < 2) return []
    
    const gaps: GapData[] = []
    
    // 根据周期类型调整缺口检测的敏感度
    let gapThreshold: number
    let minGapSize: number
    
    if (isMinuteLevel(category)) {
      // 分钟级别使用更小的阈值
      gapThreshold = 0.0005
      minGapSize = 0.005
    } else if (category === 'month') {
      // 月K线使用更严格的阈值，因为价格波动更大
      gapThreshold = 0.001
      minGapSize = 0.05
    } else if (isDayLevelOrAbove(category)) {
      // 日K和周K使用中等阈值
      gapThreshold = 0.0001
      minGapSize = 0.02
    } else {
      // 其他情况使用默认值
      gapThreshold = 0.0003
      minGapSize = 0.01
    }
    
    for (let i = 1; i < bars.length; i++) {
      const prevBar = bars[i - 1]
      const currentBar = bars[i]
      
      // 确保数据有效
      if (!prevBar || !currentBar || 
          prevBar.high === undefined || prevBar.low === undefined ||
          currentBar.high === undefined || currentBar.low === undefined) {
        continue
      }
      
      // 向上缺口：当前K线的最低价高于前一根K线的最高价
      if (currentBar.low > prevBar.high) {
        const gapSize = currentBar.low - prevBar.high
        // 根据周期类型判断是否为有效缺口
        // 检查两个条件：1. 缺口大小超过阈值 2. 缺口大小超过最小缺口大小
        if (gapSize > gapThreshold * Math.min(prevBar.high, currentBar.low) && gapSize > minGapSize) {
          // 向右延展缺口区域，直到有价格填补缺口
          let endIndex = bars.length - 1
          
          // 向右查找缺口是否被填补
          for (let j = i + 1; j < bars.length; j++) {
            // 如果当前K线的最低价低于或等于前一个K线的最高价，则缺口被填补
            if (bars[j].low <= prevBar.high) {
              endIndex = j - 1
              break
            }
          }
          
          // 计算缺口强度
          let strength: 'weak' | 'medium' | 'strong' = 'weak'
          const avgPrice = (prevBar.high + currentBar.low) / 2
          const gapRatio = gapSize / avgPrice
          
          if (gapRatio > 0.03) {
            strength = 'strong'
          } else if (gapRatio > 0.015) {
            strength = 'medium'
          }
          
          const gapData = {
            startIndex: i - 1,
            endIndex: endIndex,
            low: prevBar.high,
            high: currentBar.low,
            type: 'up' as const,
            size: gapSize,
            strength
          }
          
          gaps.push(gapData)
        }
      }
      // 向下缺口：当前K线的最高价低于前一根K线的最低价
      else if (currentBar.high < prevBar.low) {
        const gapSize = prevBar.low - currentBar.high
        // 根据周期类型判断是否为有效缺口
        // 检查两个条件：1. 缺口大小超过阈值 2. 缺口大小超过最小缺口大小
        if (gapSize > gapThreshold * Math.min(prevBar.low, currentBar.high) && gapSize > minGapSize) {
          // 向右延展缺口区域，直到有价格填补缺口
          let endIndex = bars.length - 1
          
          // 向右查找缺口是否被填补
          for (let j = i + 1; j < bars.length; j++) {
            // 如果当前K线的最高价高于或等于前一个K线的最低价，则缺口被填补
            if (bars[j].high >= prevBar.low) {
              endIndex = j - 1
              break
            }
          }
          
          // 计算缺口强度
          let strength: 'weak' | 'medium' | 'strong' = 'weak'
          const avgPrice = (prevBar.low + currentBar.high) / 2
          const gapRatio = gapSize / avgPrice
          
          if (gapRatio > 0.03) {
            strength = 'strong'
          } else if (gapRatio > 0.015) {
            strength = 'medium'
          }
          
          const gapData = {
            startIndex: i - 1,
            endIndex: endIndex,
            low: currentBar.high,
            high: prevBar.low,
            type: 'down' as const,
            size: gapSize,
            strength
          }
          
          gaps.push(gapData)
        }
      }
    }
    
    return gaps
  }

  // 计算移动平均线 - 优化版本
  const calculateMA = (data: any[], period: number): number[] => {
    // 在生产环境中减少日志输出
    if (import.meta.env.MODE === 'development') {
      console.log(`计算MA${period}:`, { dataLength: data.length, period });
    }
    
    const result: number[] = []
    
    // 检查输入数据
    if (!data || data.length === 0 || period <= 0) {
      if (import.meta.env.MODE === 'development') {
        console.warn(`MA计算失败: 无效的输入数据或周期`, { data, period });
      }
      return result;
    }
    
    // 预分配数组大小以提高性能
    result.length = data.length;
    
    for (let i = 0; i < data.length; i++) {
      if (i < period - 1) {
        result[i] = NaN;
        continue;
      }
      
      // 使用滑动窗口优化计算
      let sum = 0;
      for (let j = 0; j < period; j++) {
        const value = data[i - j].close;
        if (value === undefined || value === null || isNaN(value)) {
          result[i] = NaN;
          sum = NaN;
          break;
        }
        sum += value;
      }
      
      // 只有当sum有效时才计算平均值
      if (!isNaN(sum)) {
        result[i] = sum / period;
        // 在开发环境中添加调试信息
        if (import.meta.env.MODE === 'development' && i < 5) {
          console.log(`MA${period}[${i}]: sum=${sum}, value=${result[i]}`);
        }
      } else {
        result[i] = NaN;
      }
    }
    
    if (import.meta.env.MODE === 'development') {
      console.log(`MA${period}计算完成，结果长度:`, result.length);
    }
    return result;
  }

  // 计算EMA指数移动平均线
  const calculateEMA = (data: any[], period: number): number[] => {
    const result: number[] = []
    const multiplier = 2 / (period + 1)
    for (let i = 0; i < data.length; i++) {
      if (i === 0) {
        result.push(data[i].close)
      } else {
        result.push(data[i].close * multiplier + result[i - 1] * (1 - multiplier))
      }
    }
    return result
  }

  // 计算布林带
  const calculateBOLL = (data: any[], period: number, multiplier: number): { upper: number[], middle: number[], lower: number[] } => {
    const middle = calculateMA(data, period)
    const upper: number[] = []
    const lower: number[] = []
    
    for (let i = 0; i < data.length; i++) {
      if (i < period - 1) {
        upper.push(NaN)
        lower.push(NaN)
        continue
      }
      
      let sum = 0
      for (let j = 0; j < period; j++) {
        const diff = data[i - j].close - middle[i]
        sum += diff * diff
      }
      const stdDev = Math.sqrt(sum / period)
      
      upper.push(middle[i] + (stdDev * multiplier))
      lower.push(middle[i] - (stdDev * multiplier))
    }
    
    return { upper, middle, lower }
  }

  // 计算MACD
  const calculateMACD = (data: any[], fastPeriod: number, slowPeriod: number, signalPeriod: number): { dif: number[], dea: number[], bar: number[] } => {
    const fastEMA = calculateEMA(data, fastPeriod)
    const slowEMA = calculateEMA(data, slowPeriod)
    const dif: number[] = []
    
    for (let i = 0; i < data.length; i++) {
      dif.push(fastEMA[i] - slowEMA[i])
    }
    
    const dea = calculateEMA(dif.map((value, index) => ({ close: value })), signalPeriod)
    const bar: number[] = []
    
    for (let i = 0; i < dif.length; i++) {
      bar.push((dif[i] - dea[i]) * 2)
    }
    
    return { dif, dea, bar }
  }

  // 计算RSI相对强弱指数
  const calculateRSI = (data: any[], period: number): number[] => {
    const result: number[] = []
    let gains = 0
    let losses = 0
    
    for (let i = 0; i < data.length; i++) {
      if (i === 0) {
        result.push(NaN)
        continue
      }
      
      const change = data[i].close - data[i - 1].close
      if (change >= 0) {
        gains += change
      } else {
        losses -= change
      }
      
      if (i < period) {
        result.push(NaN)
      } else {
        if (i === period) {
          gains /= period
          losses /= period
        } else {
          gains = (gains * (period - 1) + Math.max(change, 0)) / period
          losses = (losses * (period - 1) + Math.max(-change, 0)) / period
        }
        
        const rs = losses === 0 ? 100 : gains / losses
        result.push(100 - (100 / (1 + rs)))
      }
    }
    
    return result
  }

  // 格式化 tooltip 显示内容
  const formatTooltipContent = (params: any) => {
    if (!params || params.length === 0) return ''
    
    let tooltipContent = params[0].name + '<br/>'
    
    // 分离K线数据和其他指标数据
    const klineParam = params.find((p: any) => p.seriesName === 'K线')
    const otherParams = params.filter((p: any) => p.seriesName !== 'K线')
    
    // 处理K线数据
    if (klineParam) {
      const data = klineParam.data
      if (data && Array.isArray(data) && data.length >= 4) {
        const open = Number(data[0])
        const close = Number(data[1])
        const low = Number(data[2])
        const high = Number(data[3])
        
        if (!isNaN(open) && !isNaN(close) && !isNaN(low) && !isNaN(high) &&
            isFinite(open) && isFinite(close) && isFinite(low) && isFinite(high)) {
          tooltipContent += `开盘: ${open.toFixed(2)}<br/>`
          tooltipContent += `收盘: ${close.toFixed(2)}<br/>`
          tooltipContent += `最低: ${low.toFixed(2)}<br/>`
          tooltipContent += `最高: ${high.toFixed(2)}<br/>`
          
          // 计算涨跌幅
          const preClose = open // 简化处理，实际应该从前一根K线获取
          if (preClose && preClose !== 0) {
            const change = ((close - preClose) / preClose * 100).toFixed(2)
            tooltipContent += `涨跌幅: ${change}%<br/>`
          }
        } else {
          tooltipContent += '开盘: --<br/>收盘: --<br/>最低: --<br/>最高: --<br/>'
        }
      } else {
        tooltipContent += '开盘: --<br/>收盘: --<br/>最低: --<br/>最高: --<br/>'
      }
    }
    
    // 处理其他指标数据
    otherParams.forEach((param: any) => {
      if (param.value !== undefined && param.value !== null && !isNaN(param.value)) {
        // 对于MACD的柱状图，特殊处理显示
        if (param.seriesName === 'MACD柱') {
          tooltipContent += `${param.marker}MACD: ${Number(param.value).toFixed(2)}<br/>`
        } else {
          tooltipContent += `${param.marker}${param.seriesName}: ${Number(param.value).toFixed(2)}<br/>`
        }
      }
    })
    
    return tooltipContent
  }

  function renderKline() {
    // 修复条件判断，确保在有symbol和bars时才渲染
    // 在生产环境中减少日志输出
    if (import.meta.env.MODE === 'development') {
      console.log('开始渲染K线图:', {
        hasSymbol: !!props.symbol,
        barsLength: props.bars?.length,
        symbol: props.symbol
      });
    }
    
    if (!props.symbol || !props.bars || props.bars.length === 0) {
      if (import.meta.env.MODE === 'development') {
        console.log('无法渲染K线图：缺少必要数据');
      }
      return;
    }

    if (klineRef.value && !kChart) {
      kChart = echarts.init(klineRef.value);
    }
    
    // 只有在kChart存在时才设置选项
    if (!kChart) return;
    
    // 使用更高效的数组处理方法
    const bars = props.bars;
    const len = bars.length;
    
    // 预分配数组以提高性能
    const dates: string[] = new Array(len);
    const ohlc: number[][] = new Array(len);
    const vols: number[] = new Array(len);
    
    // 单次遍历处理所有数据以提高性能
    for (let i = 0; i < len; i++) {
      const bar = bars[i];
      dates[i] = bar.time;
      ohlc[i] = [bar.open, bar.close, bar.low, bar.high];
      vols[i] = bar.volume;
    }
    
    if (import.meta.env.MODE === 'development') {
      console.log('K线图数据准备完成:', {
        datesLength: dates.length,
        ohlcLength: ohlc.length,
        hasValidData: dates.length > 0 && ohlc.length > 0
      });
    }
    
    // 统一格式化，根据周期切换格式
    const formatDateOut = (d: Date, withTime: boolean) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const da = String(d.getDate()).padStart(2, '0');
      if (!withTime) return `${y}-${m}-${da}`;
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `${y}-${m}-${da} ${hh}:${mm}`;
    };
    
    // 确保 localKCategory.value 是 string 类型，使用默认值 'day' 处理可能的 undefined
    const isMinuteCategory = ['1m','5m','15m','30m','60m'].includes(localKCategory.value || 'day');
    const formatDateLabel = (val: any): string => {
      const withTime = isMinuteCategory;
      if (typeof val === 'string') {
        // 常见格式：'YYYY-MM-DD' 或 含时间字符串
        const d = new Date(val);
        if (!Number.isNaN(d.getTime())) return formatDateOut(d, withTime);
        // 无法解析则尽量截取
        if (!withTime) return val.slice(0, 10);
        return val.length >= 16 ? val.slice(0, 16) : val;
      }
      if (typeof val === 'number') {
        const d = new Date(val);
        return Number.isNaN(d.getTime()) ? String(val) : formatDateOut(d, withTime);
      }
      return String(val);
    };

    // 指标计算 - 只在需要时计算
    let ma5: number[] = [];
    let ma10: number[] = [];
    let ma20: number[] = [];
    let ma60: number[] = [];
    
    // 只有在需要显示MA线时才计算MA数据
    if (localShowMainMA.value && localInd.value.ma?.enabled) {
      ma5 = calculateMA(bars, 5);
      ma10 = calculateMA(bars, 10);
      ma20 = calculateMA(bars, 20);
      ma60 = calculateMA(bars, 60);
      
      // 在开发环境中检查MA计算结果
      if (import.meta.env.MODE === 'development') {
        console.log('MA计算结果:', {
          ma5: ma5.slice(0, 5),
          ma10: ma10.slice(0, 5),
          ma20: ma20.slice(0, 5),
          ma60: ma60.slice(0, 5),
          showMainMA: localShowMainMA.value,
          maEnabled: localInd.value.ma?.enabled
        });
      }
    }
    
    const ema20 = localInd.value.ema?.enabled ? calculateEMA(bars, 20) : [];
    
    // BOLL指标 - 只在启用时计算
    const boll = localInd.value.boll?.enabled ? 
      calculateBOLL(bars, localInd.value.boll?.p || 20, localInd.value.boll?.k || 2) : 
      { upper: [], middle: [], lower: [] };
    
    // MACD指标 - 只在启用时计算
    const macd = localInd.value.macd?.enabled ? 
      calculateMACD(
        bars, 
        localInd.value.macd?.fast || 12, 
        localInd.value.macd?.slow || 26, 
        localInd.value.macd?.signal || 9
      ) : { dif: [], dea: [], bar: [] };
    
    // RSI指标 - 只在启用时计算
    const rsi6 = localInd.value.rsi?.enabled ? calculateRSI(bars, 6) : [];
    const rsi12 = localInd.value.rsi?.enabled ? calculateRSI(bars, 12) : [];
    const rsi24 = localInd.value.rsi?.enabled ? calculateRSI(bars, 24) : [];

    // 使用优化的缺口检测算法 - 只在需要时检测
    const gapSeriesData: GapData[] = detectGaps(bars, localKCategory.value || 'day');
    
    // 根据不同周期类型调整渲染参数
    const isMinuteLevelChart = isMinuteLevel(localKCategory.value || 'day');
    const isDayLevelOrAboveChart = isDayLevelOrAbove(localKCategory.value || 'day');
    
    // 为不同周期类型设置不同的缺口显示参数
    let gapOpacity: number;
    let gapBorderColor: string;
    let gapBorderWidth: number;
    
    if (isMinuteLevelChart) {
      gapOpacity = 0.3;
      gapBorderColor = 'rgba(128, 128, 128, 0.6)';
      gapBorderWidth = 1;
    } else if (localKCategory.value === 'month') {
      // 月K线使用更高的透明度以便更清楚地显示
      gapOpacity = 0.35;
      gapBorderColor = 'rgba(128, 128, 128, 0.65)';
      gapBorderWidth = 1.5;
    } else if (isDayLevelOrAboveChart) {
      gapOpacity = 0.25;
      gapBorderColor = 'rgba(128, 128, 128, 0.5)';
      gapBorderWidth = 1;
    } else {
      gapOpacity = 0.28;
      gapBorderColor = 'rgba(128, 128, 128, 0.55)';
      gapBorderWidth = 1;
    }

    const textColor = props.isDark ? '#cfd3dc' : '#666';
    // 使用纯色背景，符合用户偏好
    const gridBg = '#ffffff';
    const splitLine = props.isDark ? '#2c2f36' : '#e5e7eb';
    // 使用纯色面板背景
    const panelFillA = '#ffffff';
    const panelFillB = '#f8f9fa';
    const axisBorder = props.isDark ? '#3a3f46' : '#dcdfe6';
    const upColor = props.isDark ? '#f44e4e' : '#ef5350';
    const downColor = props.isDark ? '#26a69a' : '#26a69a';
    // 添加缺失的变量定义
    const gridBorder = axisBorder;
    const axisLine = props.isDark ? '#4c5058' : '#999';
    const axisLabel = textColor;

    const series: any[] = [];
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
      },
      // 禁用动画以提高性能
      animation: false
    };
    
    // 添加缺口标记区域
    if (gapSeriesData.length > 0) {
      const markAreas: any[] = [];
      
      for (let i = 0; i < gapSeriesData.length; i++) {
        const gap = gapSeriesData[i];
        // 确保缺口区域覆盖整个K线柱，从startIndex到endIndex
        // 对于向上缺口和向下缺口，需要确保坐标正确
        let lowValue, highValue;
        
        if (gap.type === 'up') {
          // 向上缺口：从上一根K线的最高价到当前K线的最低价
          lowValue = gap.low   // prevBar.high
          highValue = gap.high // currentBar.low
        } else {
          // 向下缺口：从当前K线的最高价到上一根K线的最低价
          lowValue = gap.low   // currentBar.high
          highValue = gap.high // prevBar.low
        }
        
        // 确保low < high
        const actualLow = Math.min(lowValue, highValue);
        const actualHigh = Math.max(lowValue, highValue);
        
        // 确保索引有效（使用ohlc数组的长度来限制索引范围）
        const startIndex = Math.max(0, Math.min(gap.startIndex, ohlc.length - 1));
        const endIndex = Math.max(0, Math.min(gap.endIndex, ohlc.length - 1));
        
        markAreas.push([
          {
            xAxis: startIndex,
            yAxis: actualLow
          },
          {
            xAxis: endIndex,
            yAxis: actualHigh
          }
        ]);
      }
      
      candlestickSeries.markArea = {
        data: markAreas,
        itemStyle: {
          color: 'rgba(128, 128, 128, 0.25)', // 使用指定的灰色和透明度，符合用户偏好
          borderColor: 'rgba(128, 128, 128, 0.5)', // 边框颜色
          borderWidth: 1,
          borderType: 'solid'
        },
        emphasis: {
          itemStyle: {
            color: 'rgba(128, 128, 128, 0.35)', // 悬停时 slightly more opaque
            borderColor: 'rgba(128, 128, 128, 0.7)',
            borderWidth: 1.5
          }
        },
        blur: {
          itemStyle: {
            color: 'rgba(128, 128, 128, 0.2)' // 失焦时 slightly less opaque
          }
        },
        silent: false // 允许交互
      };
    }
    
    series.push(candlestickSeries);
    
    // 覆盖指标 - 仅当启用主图均值线时才显示
    if (import.meta.env.MODE === 'development') {
      console.log('检查是否添加MA线:', {
        showMainMA: localShowMainMA.value,
        maEnabled: localInd.value.ma?.enabled,
        shouldAddMA: localShowMainMA.value && localInd.value.ma?.enabled
      });
    }
    
    // 确保MA线数据正确计算并添加到图表中
    if (localShowMainMA.value && localInd.value.ma?.enabled) {
      if (import.meta.env.MODE === 'development') {
        console.log('正在添加MA线到图表', {
          ma5Length: ma5.length,
          ma10Length: ma10.length,
          ma20Length: ma20.length,
          ma60Length: ma60.length
        });
      }
      
      // 检查MA数据是否有效
      const isValidMAData = (data: number[]): boolean => {
        return data && data.length > 0 && data.some(val => !isNaN(val) && isFinite(val));
      };
      
      // 添加MA线，只在数据有效时添加
      if (localInd.value.ma.p1 > 0 && isValidMAData(ma5)) {
        series.push({ 
          type: 'line', 
          data: ma5, 
          name: `MA${localInd.value.ma.p1}`, 
          xAxisIndex: 0, 
          yAxisIndex: 0, 
          showSymbol: false, 
          smooth: true,
          animation: false,
          lineStyle: {
            color: '#409eff',
            width: 1.5
          },
          z: 2
        });
      }
      
      if (localInd.value.ma.p2 > 0 && isValidMAData(ma10)) {
        series.push({ 
          type: 'line', 
          data: ma10, 
          name: `MA${localInd.value.ma.p2}`, 
          xAxisIndex: 0, 
          yAxisIndex: 0, 
          showSymbol: false, 
          smooth: true,
          animation: false,
          lineStyle: {
            color: '#67c23a',
            width: 1.5
          },
          z: 2
        });
      }
      
      if (localInd.value.ma.p3 > 0 && isValidMAData(ma20)) {
        series.push({ 
          type: 'line', 
          data: ma20, 
          name: `MA${localInd.value.ma.p3}`, 
          xAxisIndex: 0, 
          yAxisIndex: 0, 
          showSymbol: false, 
          smooth: true,
          animation: false,
          lineStyle: {
            color: '#e6a23c',
            width: 1.5
          },
          z: 2
        });
      }
      
      if (localInd.value.ma.p4 > 0 && isValidMAData(ma60)) {
        series.push({ 
          type: 'line', 
          data: ma60, 
          name: `MA${localInd.value.ma.p4}`, 
          xAxisIndex: 0, 
          yAxisIndex: 0, 
          showSymbol: false, 
          smooth: true,
          animation: false,
          lineStyle: {
            color: '#f56c6c',
            width: 1.5
          },
          z: 2
        });
      }
    }
    
    // 添加一个优化的MA线显示检查
    if (import.meta.env.MODE === 'development') {
      console.log('MA线最终添加结果:', series.filter(s => s.name && s.name.startsWith('MA')).length);
    }
    
    // EMA指标
    if (localInd.value.ema?.enabled && ema20.length > 0) {
      series.push({ 
        type: 'line', 
        data: ema20, 
        name: `EMA${localInd.value.ema.p}`, 
        xAxisIndex: 0, 
        yAxisIndex: 0, 
        showSymbol: false, 
        smooth: true,
        animation: false,
        lineStyle: {
          color: '#909399',
          width: 2
        }
      });
    }
    
    // BOLL指标
    if (localInd.value.boll?.enabled && boll.upper.length > 0) {
      series.push({ 
        type: 'line', 
        data: boll.upper, 
        name: 'BOLL上轨', 
        xAxisIndex: 0, 
        yAxisIndex: 0, 
        showSymbol: false, 
        smooth: true,
        animation: false,
        lineStyle: {
          color: '#8e71c7',
          width: 1
        }
      });
      series.push({ 
        type: 'line', 
        data: boll.middle, 
        name: 'BOLL中轨', 
        xAxisIndex: 0, 
        yAxisIndex: 0, 
        showSymbol: false, 
        smooth: true,
        animation: false,
        lineStyle: {
          color: '#8e71c7',
          width: 2
        }
      });
      series.push({ 
        type: 'line', 
        data: boll.lower, 
        name: 'BOLL下轨', 
        xAxisIndex: 0, 
        yAxisIndex: 0, 
        showSymbol: false, 
        smooth: true,
        animation: false,
        lineStyle: {
          color: '#8e71c7',
          width: 1
        }
      });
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
    });

    // 优化ECharts配置以提高性能
    kChart?.setOption({
      title: {
        text: props.symbol ? `${props.symbol} ${props.name || ''}` : '',
        left: 'center',
        top: 10,
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: props.isDark ? '#ffffff' : '#2c3e50'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross'
        },
        formatter: (params: any) => formatTooltipContent(params),
        // 优化tooltip性能
        transitionDuration: 0.1,
        backgroundColor: props.isDark ? 'rgba(30, 30, 30, 0.9)' : 'rgba(255, 255, 255, 0.9)',
        borderColor: props.isDark ? '#4c5058' : '#dcdfe6',
        borderWidth: 1,
        textStyle: {
          color: props.isDark ? '#cfd3dc' : '#606266'
        },
        padding: 12,
        borderRadius: 8,
        extraCssText: 'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); backdrop-filter: blur(5px);'
      },
      axisPointer: {
        link: [{ xAxisIndex: 'all' }],
        label: {
          backgroundColor: props.isDark ? '#4c5058' : '#777',
          borderRadius: 4,
          padding: [4, 8]
        }
      },
      grid: [
        {
          left: '10%',
          right: '10%',
          height: '60%',
          show: true,
          borderColor: gridBorder,
          backgroundColor: gridBg, // 确保使用纯白色背景
          borderWidth: 1,
          shadowColor: 'rgba(0, 0, 0, 0.05)',
          shadowBlur: 4,
          shadowOffsetX: 2,
          shadowOffsetY: 2
        },
        {
          left: '10%',
          right: '10%',
          top: '75%',
          height: '15%',
          show: true,
          borderColor: gridBorder,
          backgroundColor: gridBg, // 确保使用纯白色背景
          borderWidth: 1,
          shadowColor: 'rgba(0, 0, 0, 0.05)',
          shadowBlur: 4,
          shadowOffsetX: 2,
          shadowOffsetY: 2
        }
      ],
      xAxis: [
        {
          type: 'category',
          data: dates,
          scale: true,
          boundaryGap: false,
          axisLine: { 
            lineStyle: { 
              color: axisLine 
            } 
          },
          axisLabel: { 
            color: axisLabel,
            formatter: formatDateLabel
          },
          splitLine: { 
            show: true,
            lineStyle: { 
              color: splitLine 
            } 
          },
          splitArea: { 
            show: true, 
            areaStyle: { 
              color: [panelFillA, panelFillB] 
            } 
          },
          // 优化性能
          triggerEvent: false
        },
        {
          type: 'category',
          gridIndex: 1,
          data: dates,
          scale: true,
          boundaryGap: false,
          axisLine: { 
            lineStyle: { 
              color: axisLine 
            } 
          },
          axisLabel: { 
            color: axisLabel,
            formatter: formatDateLabel
          },
          splitLine: { 
            show: false
          },
          axisTick: { 
            show: false 
          },
          // 优化性能
          triggerEvent: false
        }
      ],
      yAxis: [
        {
          scale: true,
          axisLine: { 
            lineStyle: { 
              color: axisLine 
            } 
          },
          axisLabel: { 
            color: axisLabel,
            formatter: (val: any) => {
              // 根据数值大小选择合适的格式
              if (val >= 1000) {
                return (val / 1000).toFixed(1) + 'K';
              }
              return val.toFixed(2);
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
          },
          // 优化性能
          triggerEvent: false
        },
        {
          scale: true,
          gridIndex: 1,
          axisLine: { 
            lineStyle: { 
              color: axisLine 
            } 
          },
          axisLabel: { 
            color: axisLabel,
            formatter: (val: any) => {
              // 成交量格式化
              if (val >= 100000000) {
                return (val / 100000000).toFixed(1) + '亿';
              } else if (val >= 10000) {
                return (val / 10000).toFixed(1) + '万';
              }
              return val;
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
          },
          // 优化性能
          triggerEvent: false
        }
      ],
      series,
      backgroundColor: '#ffffff',
      // 优化渲染性能
      progressive: 1000,
      progressiveThreshold: 3000,
      progressiveChunkMode: 'mod'
    }, true);
    
    // 调整图表大小
    kChart?.resize();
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

  // 监听数据变化时重绘 - 优化版本
  watch([() => props.bars, () => props.isDark], () => {
    // 使用防抖优化，避免频繁重绘
    if (watchDataChangeDebounceTimer) {
      clearTimeout(watchDataChangeDebounceTimer);
    }
    watchDataChangeDebounceTimer = window.setTimeout(() => {
      renderKline();
    }, 50); // 50ms防抖延迟
  }, { deep: true });

  // 监听主图均值线显示状态变化时重绘 - 优化版本
  watch(localShowMainMA, () => {
    // 使用防抖优化，避免频繁重绘
    if (localShowMainMADebounceTimer) {
      clearTimeout(localShowMainMADebounceTimer);
    }
    localShowMainMADebounceTimer = window.setTimeout(() => {
      if (import.meta.env.MODE === 'development') {
        console.log('主图MA状态变化，重新渲染图表:', localShowMainMA.value);
      }
      renderKline();
    }, 100); // 100ms防抖延迟
  });

  // 监听指标配置变化时重绘
  watch(localInd, () => {
    if (watchDataChangeDebounceTimer) {
      clearTimeout(watchDataChangeDebounceTimer);
    }
    watchDataChangeDebounceTimer = window.setTimeout(() => {
      renderKline();
    }, 100); // 100ms防抖延迟
  }, { deep: true });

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