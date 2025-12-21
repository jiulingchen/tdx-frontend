<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch, ref } from 'vue'
import { Close, Warning } from '@element-plus/icons-vue'
import type { Schemas } from '@/types/generated/api-types'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

interface Props {
  symbol: string
  market: 'SH' | 'SZ'
  autoRefreshInterval?: number
  isCbMode?: boolean // 添加可转债模式标志
  isEtfMode?: boolean // 新增ETF标志
}

const props = withDefaults(defineProps<Props>(), {
  autoRefreshInterval: 30000, // 增加到30秒，避免过于频繁的请求
  isCbMode: false, // 默认为股票模式
  isEtfMode: false
})

const emit = defineEmits<{
  (e: 'remove', symbol: string): void
}>()

// 直接同步导入 stores，确保在使用前已初始化
// Pinia store 是同步的，可以直接导入
import { useQuoteStore } from '@/modules/market/quoteStore'
import { useEtfQuoteStore } from '@/modules/etf/etfQuoteStore'

// 根据模式选择不同的数据源
const marketStore = computed(() => {
  return props.isEtfMode ? useEtfQuoteStore() : useQuoteStore()
})
const cbQuote = ref<any>(null)

// 响应式状态
// store 已经同步初始化，所以标记为已初始化
const isStoreInitialized = ref(true)

const loading = computed(() => {
  if (props.isCbMode) {
    // 可转债模式：安全访问 loading 属性
    if (!cbQuote.value) return false
    try {
      const cbLoading = cbQuote.value.loading
      // 检查是否是 Vue Ref 对象
      if (cbLoading != null && typeof cbLoading === 'object') {
        // 如果是 Ref 对象，访问其 value 属性
        if ('value' in cbLoading) {
          return Boolean(cbLoading.value)
        }
        // 如果不是 Ref 对象，直接使用（理论上不应该发生）
        return Boolean(cbLoading)
      }
    } catch (error) {
      // 如果访问出错，返回 false
      console.warn('Error accessing cbQuote.loading:', error)
      return false
    }
    return false
  }
  // 股票模式下检查marketStore中的加载状态
  const store = marketStore.value
  if (!store || !isStoreInitialized.value) return false
  const key = `${props.symbol}:${props.market}`;
  return store.loading?.[key] || false
})

const error = computed(() => {
  if (props.isCbMode) {
    // 可转债模式：安全访问 error 属性
    if (!cbQuote.value) return null
    try {
      const cbError = cbQuote.value.error
      // 检查是否是 Vue Ref 对象
      if (cbError != null && typeof cbError === 'object') {
        // 如果是 Ref 对象，访问其 value 属性
        if ('value' in cbError) {
          return cbError.value || null
        }
        // 如果不是 Ref 对象，直接使用（理论上不应该发生）
        return cbError || null
      }
    } catch (error) {
      // 如果访问出错，返回 null
      console.warn('Error accessing cbQuote.error:', error)
      return null
    }
    return null
  }
  // 股票模式下检查marketStore中的错误状态
  const store = marketStore.value
  if (!store || !isStoreInitialized.value) return null
  const key = `${props.symbol}:${props.market}`;
  return store.errors?.[key] || null
})

// 修改quoteData的计算逻辑，使其在可转债模式下也能正确获取WebSocket数据
const quoteData = computed(() => {
  if (props.isCbMode) {
    // 可转债模式优先使用useCbQuote获取的数据
    if (cbQuote.value && cbQuote.value.quote) {
      try {
        // cbQuote.value.quote 是一个 ref<ConvertibleBondQuote | null>
        // 在 Vue 3 的 computed 中访问 ref 时，需要显式访问 .value 属性
        const quoteRef = cbQuote.value.quote
        
        // 尝试获取 quote 的值
        // 如果 quoteRef 是一个 ref 对象，访问 .value
        // 如果已经是解包后的值，直接使用
        let quoteValue: any = null
        
        // 检查是否是 ref 对象（RefImpl）
        if (quoteRef && typeof quoteRef === 'object') {
          // 尝试访问 .value 属性
          if ('value' in quoteRef) {
            quoteValue = (quoteRef as any).value
          } else {
            // 没有 .value 属性，说明可能已经是解包后的值
            quoteValue = quoteRef
          }
        } else {
          quoteValue = quoteRef
        }
        
        // 检查数据是否有效
        // 根据日志，数据对象已经有 symbol、lastPrice 等属性
        if (quoteValue && typeof quoteValue === 'object' && quoteValue !== null) {
          // 计算一个“有效价格”用于判断是否采用 cbQuote 的数据
          const candidateLast =
            quoteValue.lastPrice ??
            quoteValue.last_price ??
            quoteValue.last

          const lastNum =
            typeof candidateLast === 'string'
              ? parseFloat(candidateLast)
              : candidateLast

          // 只有当价格是有效数字且大于 0 时，才优先使用 cbQuote 的数据
          if (typeof lastNum === 'number' && !isNaN(lastNum) && lastNum > 0) {
            return quoteValue
          }
        }
      } catch (error) {
        console.warn('[MonitorItemCard] Error accessing cbQuote.quote:', error)
      }
    }
    // 如果useCbQuote没有数据，尝试从marketStore获取（WebSocket数据）
    const store = marketStore.value
    if (!store) {
      return null
    }
    const key = `${props.symbol}:${props.market}`;
    return store.quotes?.[key] || null;
  } else {
    // 股票或ETF模式使用marketStore数据
    const store = marketStore.value
    if (!store) return null
    const key = `${props.symbol}:${props.market}`;
    return store.quotes?.[key] || null;
  }
})

// 格式化价格
const formatPrice = computed(() => {
  if (!quoteData.value) return '--'

  if (props.isCbMode) {
    // 可转债数据 - 保留三位小数
    const cbQuote = quoteData.value as any
    // 支持多种字段名：lastPrice, last_price, last
    const lastPrice = cbQuote.lastPrice !== undefined ? cbQuote.lastPrice : 
                     (cbQuote.last_price !== undefined ? cbQuote.last_price : 
                     (cbQuote.last !== undefined ? cbQuote.last : null))
    
    if (lastPrice !== null && lastPrice !== undefined) {
      const priceNum = typeof lastPrice === 'string' ? parseFloat(lastPrice) : lastPrice
      if (typeof priceNum === 'number' && !isNaN(priceNum)) {
        return priceNum.toFixed(3)
      }
    }
    return '--'
  } else if (props.isEtfMode) {
    // ETF数据 - 保留三位小数
    const etfQuote = quoteData.value as any
    if (!etfQuote) {
      return '--'
    }
    
    // 字段映射：使用 ?? 而不是 ||，避免0值被误判
    // 优先检查 last 字段（这是处理后的字段），然后检查原始字段
    const last = etfQuote.last ?? etfQuote.last_price ?? etfQuote.lastPrice
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' 
      ? (isNaN(parseFloat(last)) ? undefined : parseFloat(last))
      : (typeof last === 'number' ? last : undefined)
    
    // 如果价格是有效数字（包括0），则显示；否则显示"--"
    // 注意：价格为0可能是停牌，应该显示0.000而不是"--"
    if (lastNum !== undefined && typeof lastNum === 'number' && !isNaN(lastNum)) {
      return lastNum.toFixed(3)
    }
    return '--'
  } else if (!props.isCbMode && !props.isEtfMode && quoteData.value) {
    // 股票数据 - 保留两位小数
    const stockQuote = quoteData.value as any
    // 字段映射：后端返回 last_price，前端使用 last
    const last = stockQuote.last_price ?? stockQuote.lastPrice ?? stockQuote.last ?? 0
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' ? parseFloat(last) : last
    if (typeof lastNum === 'number' && !isNaN(lastNum) && lastNum > 0) {
      return lastNum.toFixed(2)
    }
    return '--'
  }
  return '--'
})

// 格式化涨跌幅
const formatChange = computed(() => {
  if (!quoteData.value) return '--'

  let changePercent: number | undefined = undefined
  if (props.isCbMode) {
    // 可转债数据
    const cbQuote = quoteData.value as any
    // 支持多种字段名：changePercent, change_percent, change_percentage
    const changePercentValue = cbQuote.changePercent !== undefined ? cbQuote.changePercent :
                              (cbQuote.change_percent !== undefined ? cbQuote.change_percent :
                              (cbQuote.change_percentage !== undefined ? cbQuote.change_percentage : null))
    
    if (changePercentValue !== null && changePercentValue !== undefined) {
      const percentNum = typeof changePercentValue === 'string' ? parseFloat(changePercentValue) : changePercentValue
      if (typeof percentNum === 'number' && !isNaN(percentNum)) {
        changePercent = percentNum
      }
    } else {
      // 如果没有涨跌幅，尝试计算：使用 lastPrice 和 prevClose
      const lastPrice = cbQuote.lastPrice !== undefined ? cbQuote.lastPrice : 
                       (cbQuote.last_price !== undefined ? cbQuote.last_price : 
                       (cbQuote.last !== undefined ? cbQuote.last : null))
      const prevClose = cbQuote.prevClose !== undefined ? cbQuote.prevClose :
                       (cbQuote.prev_close !== undefined ? cbQuote.prev_close :
                       (cbQuote.pre_close !== undefined ? cbQuote.pre_close : null))
      
      if (lastPrice !== null && prevClose !== null && prevClose !== 0) {
        const lastNum = typeof lastPrice === 'string' ? parseFloat(lastPrice) : lastPrice
        const prevCloseNum = typeof prevClose === 'string' ? parseFloat(prevClose) : prevClose
        if (typeof lastNum === 'number' && typeof prevCloseNum === 'number' && 
            !isNaN(lastNum) && !isNaN(prevCloseNum) && prevCloseNum !== 0) {
          changePercent = ((lastNum - prevCloseNum) / prevCloseNum) * 100
        }
      }
    }
  } else if (props.isEtfMode) {
    // ETF数据 - 字段映射
    const etfQuote = quoteData.value as any
    // 字段映射：使用 ?? 而不是 ||，避免0值被误判
    const last = etfQuote.last_price ?? etfQuote.lastPrice ?? etfQuote.last
    const preClose = etfQuote.pre_close ?? etfQuote.preClose ?? etfQuote.prevClose ?? etfQuote.preClosePrice
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' 
      ? (isNaN(parseFloat(last)) ? undefined : parseFloat(last))
      : (typeof last === 'number' ? last : undefined)
    const preCloseNum = typeof preClose === 'string'
      ? (isNaN(parseFloat(preClose)) ? undefined : parseFloat(preClose))
      : (typeof preClose === 'number' ? preClose : undefined)

    // 只有当两个值都是有效数字且昨收不为0时才计算涨跌幅
    if (lastNum !== undefined && preCloseNum !== undefined &&
        typeof lastNum === 'number' && typeof preCloseNum === 'number' &&
        !isNaN(lastNum) && !isNaN(preCloseNum) && preCloseNum !== 0) {
      changePercent = ((lastNum - preCloseNum) / preCloseNum * 100)
    }
    // 如果价格无效或昨收为0，changePercent保持为undefined，最终会显示"--"
  } else if (!props.isCbMode && !props.isEtfMode && quoteData.value) {
    // 股票数据
    const stockQuote = quoteData.value as any
    // 字段映射：后端返回 last_price，前端使用 last
    const last = stockQuote.last_price ?? stockQuote.lastPrice ?? stockQuote.last ?? 0
    const preClose = stockQuote.pre_close ?? stockQuote.preClose ?? stockQuote.prevClose ?? 0
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' ? parseFloat(last) : last
    const preCloseNum = typeof preClose === 'string' ? parseFloat(preClose) : preClose

    if (typeof lastNum === 'number' && typeof preCloseNum === 'number' &&
        !isNaN(lastNum) && !isNaN(preCloseNum) && preCloseNum !== 0) {
      changePercent = ((lastNum - preCloseNum) / preCloseNum * 100)
    }
  }

  // 如果涨跌幅未定义或无效，返回"--"
  if (changePercent === undefined || isNaN(changePercent)) {
    return '--'
  }

  const sign = changePercent > 0 ? '+' : ''
  return `${sign}${changePercent.toFixed(2)}%`
})

// 格式化涨跌额
const formatChangeAmount = computed(() => {
  if (!quoteData.value) return '--'

  let change = 0
  if (props.isCbMode) {
    // 可转债数据 - 保留三位小数
    const cbQuote = quoteData.value as any
    // 支持多种字段名：change, changeAmount
    const changeValue = cbQuote.change !== undefined ? cbQuote.change :
                       (cbQuote.changeAmount !== undefined ? cbQuote.changeAmount : null)
    
    if (changeValue !== null && changeValue !== undefined) {
      const changeNum = typeof changeValue === 'string' ? parseFloat(changeValue) : changeValue
      if (typeof changeNum === 'number' && !isNaN(changeNum)) {
        change = changeNum
      }
    } else {
      // 如果没有涨跌额，尝试计算：使用 lastPrice 和 prevClose
      const lastPrice = cbQuote.lastPrice !== undefined ? cbQuote.lastPrice : 
                       (cbQuote.last_price !== undefined ? cbQuote.last_price : 
                       (cbQuote.last !== undefined ? cbQuote.last : null))
      const prevClose = cbQuote.prevClose !== undefined ? cbQuote.prevClose :
                       (cbQuote.prev_close !== undefined ? cbQuote.prev_close :
                       (cbQuote.pre_close !== undefined ? cbQuote.pre_close : null))
      
      if (lastPrice !== null && prevClose !== null) {
        const lastNum = typeof lastPrice === 'string' ? parseFloat(lastPrice) : lastPrice
        const prevCloseNum = typeof prevClose === 'string' ? parseFloat(prevClose) : prevClose
        if (typeof lastNum === 'number' && typeof prevCloseNum === 'number' && 
            !isNaN(lastNum) && !isNaN(prevCloseNum)) {
          change = lastNum - prevCloseNum
        }
      }
    }
  } else if (props.isEtfMode && quoteData.value) {
    // ETF数据 - 字段映射
    const etfQuote = quoteData.value as any
    // 字段映射：使用 ?? 而不是 ||，避免0值被误判
    const last = etfQuote.last_price ?? etfQuote.lastPrice ?? etfQuote.last
    const preClose = etfQuote.pre_close ?? etfQuote.preClose ?? etfQuote.prevClose ?? etfQuote.preClosePrice
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' 
      ? (isNaN(parseFloat(last)) ? undefined : parseFloat(last))
      : (typeof last === 'number' ? last : undefined)
    const preCloseNum = typeof preClose === 'string'
      ? (isNaN(parseFloat(preClose)) ? undefined : parseFloat(preClose))
      : (typeof preClose === 'number' ? preClose : undefined)

    // 只有当两个值都是有效数字时才计算涨跌额
    if (lastNum !== undefined && preCloseNum !== undefined &&
        typeof lastNum === 'number' && typeof preCloseNum === 'number' &&
        !isNaN(lastNum) && !isNaN(preCloseNum)) {
      change = lastNum - preCloseNum
    }
  } else if (!props.isCbMode && !props.isEtfMode && quoteData.value) {
    // 股票数据 - 字段映射
    const stockQuote = quoteData.value as any
    // 字段映射：后端返回 last_price，前端使用 last
    const last = stockQuote.last_price ?? stockQuote.lastPrice ?? stockQuote.last ?? 0
    const preClose = stockQuote.pre_close ?? stockQuote.preClose ?? stockQuote.prevClose ?? 0
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' ? parseFloat(last) : last
    const preCloseNum = typeof preClose === 'string' ? parseFloat(preClose) : preClose

    if (typeof lastNum === 'number' && typeof preCloseNum === 'number' &&
        !isNaN(lastNum) && !isNaN(preCloseNum)) {
      change = lastNum - preCloseNum
    }
  }

  const sign = change > 0 ? '+' : ''
  // 可转债保留三位小数，ETF和股票保留两位小数
  const decimals = props.isCbMode ? 3 : 2
  return `${sign}${change.toFixed(decimals)}`
})

// 格式化成交量
const formatVolume = computed(() => {
  if (!quoteData.value) return '--'

  let volume = 0
  if ('volume' in quoteData.value) {
    const volumeValue = quoteData.value.volume
    if (typeof volumeValue === 'number' && !isNaN(volumeValue)) {
      volume = volumeValue
    } else if (typeof volumeValue === 'string') {
      volume = parseFloat(volumeValue) || 0
    }
  }

  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
})

// 格式化成交额
const formatAmount = computed(() => {
  if (!quoteData.value) return '--'

  let amount = 0
  // 可转债使用 turnover 字段，股票/ETF 使用 amount 字段
  if (props.isCbMode && 'turnover' in quoteData.value) {
    const turnoverValue = (quoteData.value as any).turnover
    if (typeof turnoverValue === 'number' && !isNaN(turnoverValue)) {
      amount = turnoverValue
    } else if (typeof turnoverValue === 'string') {
      amount = parseFloat(turnoverValue) || 0
    }
  } else if ('amount' in quoteData.value) {
    const amountValue = (quoteData.value as any).amount
    if (typeof amountValue === 'number' && !isNaN(amountValue)) {
      amount = amountValue
    } else if (typeof amountValue === 'string') {
      amount = parseFloat(amountValue) || 0
    }
  } else if ('turnover' in quoteData.value) {
    // 降级处理：如果没有 amount，尝试使用 turnover
    const turnoverValue = (quoteData.value as any).turnover
    if (typeof turnoverValue === 'number' && !isNaN(turnoverValue)) {
      amount = turnoverValue
    } else if (typeof turnoverValue === 'string') {
      amount = parseFloat(turnoverValue) || 0
    }
  }

  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(3)}亿`
  } else if (amount >= 10000) {
    return `${(amount / 10000).toFixed(3)}万`
  }
  return amount.toFixed(3)
})

// 获取股票名称
const stockName = computed(() => {
  if (!quoteData.value) return ''

  if ('name' in quoteData.value) {
    return (quoteData.value as any).name || ''
  }
  return ''
})

// 格式化更新时间
const formatUpdateTime = computed(() => {
  if (!quoteData.value) return '--'

  let updateTime = ''
  if ('updateTime' in quoteData.value) {
    updateTime = (quoteData.value as any).updateTime || ''
  } else if ('timestamp' in quoteData.value) {
    updateTime = (quoteData.value as any).timestamp || ''
  } else if ('time' in quoteData.value) {
    updateTime = (quoteData.value as any).time || ''
  }

  if (updateTime) {
    // 尝试解析时间戳
    const date = new Date(updateTime)
    if (!isNaN(date.getTime())) {
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).replace(/\//g, '/').replace(',', '') // 保持斜杠分隔符
    }
  }

  return '--'
})

// 价格变化类名计算
const priceChangeClass = computed(() => {
  if (!quoteData.value) return 'neutral'

  let changeValue = 0
  if (props.isCbMode) {
    // 可转债数据
    const cbQuote = quoteData.value as any
    // 支持多种字段名：change, changeAmount
    const change = cbQuote.change !== undefined ? cbQuote.change :
                   (cbQuote.changeAmount !== undefined ? cbQuote.changeAmount : null)
    
    if (change !== null && change !== undefined) {
      const changeNum = typeof change === 'string' ? parseFloat(change) : change
      if (typeof changeNum === 'number' && !isNaN(changeNum)) {
        changeValue = changeNum
      }
    } else {
      // 如果没有涨跌额，尝试计算
      const lastPrice = cbQuote.lastPrice !== undefined ? cbQuote.lastPrice : 
                       (cbQuote.last_price !== undefined ? cbQuote.last_price : 
                       (cbQuote.last !== undefined ? cbQuote.last : null))
      const prevClose = cbQuote.prevClose !== undefined ? cbQuote.prevClose :
                       (cbQuote.prev_close !== undefined ? cbQuote.prev_close :
                       (cbQuote.pre_close !== undefined ? cbQuote.pre_close : null))
      
      if (lastPrice !== null && prevClose !== null) {
        const lastNum = typeof lastPrice === 'string' ? parseFloat(lastPrice) : lastPrice
        const prevCloseNum = typeof prevClose === 'string' ? parseFloat(prevClose) : prevClose
        if (typeof lastNum === 'number' && typeof prevCloseNum === 'number' && 
            !isNaN(lastNum) && !isNaN(prevCloseNum)) {
          changeValue = lastNum - prevCloseNum
        }
      }
    }
  } else if (props.isEtfMode && quoteData.value) {
    // ETF数据 - 字段映射
    const etfQuote = quoteData.value as any
    // 字段映射：使用 ?? 而不是 ||，避免0值被误判
    const last = etfQuote.last_price ?? etfQuote.lastPrice ?? etfQuote.last
    const preClose = etfQuote.pre_close ?? etfQuote.preClose ?? etfQuote.prevClose ?? etfQuote.preClosePrice
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' 
      ? (isNaN(parseFloat(last)) ? undefined : parseFloat(last))
      : (typeof last === 'number' ? last : undefined)
    const preCloseNum = typeof preClose === 'string'
      ? (isNaN(parseFloat(preClose)) ? undefined : parseFloat(preClose))
      : (typeof preClose === 'number' ? preClose : undefined)

    // 只有当两个值都是有效数字时才计算涨跌额
    if (lastNum !== undefined && preCloseNum !== undefined &&
        typeof lastNum === 'number' && typeof preCloseNum === 'number' &&
        !isNaN(lastNum) && !isNaN(preCloseNum)) {
      changeValue = lastNum - preCloseNum
    }
  } else if (!props.isCbMode && !props.isEtfMode && quoteData.value) {
    // 股票数据 - 字段映射
    const stockQuote = quoteData.value as any
    // 字段映射：后端返回 last_price，前端使用 last
    const last = stockQuote.last_price ?? stockQuote.lastPrice ?? stockQuote.last ?? 0
    const preClose = stockQuote.pre_close ?? stockQuote.preClose ?? stockQuote.prevClose ?? 0
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' ? parseFloat(last) : last
    const preCloseNum = typeof preClose === 'string' ? parseFloat(preClose) : preClose

    if (typeof lastNum === 'number' && typeof preCloseNum === 'number' &&
        !isNaN(lastNum) && !isNaN(preCloseNum)) {
      changeValue = lastNum - preCloseNum
    }
  }

  if (changeValue > 0) return 'positive'
  if (changeValue < 0) return 'negative'
  return 'neutral'
})

// 获取报价数据
const fetchQuote = async () => {
  // 确保 store 已初始化
  if (!isStoreInitialized.value) {
    console.warn('Store not initialized yet, skip fetchQuote')
    return
  }
  
  if (props.isCbMode) {
    // 可转债模式
    if (cbQuote.value && typeof cbQuote.value.fetchQuote === 'function') {
      try {
        await cbQuote.value.fetchQuote()
      } catch (error: any) {
        // 忽略请求取消错误，这是正常现象
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
          return;
        }
        // 对于其他错误，记录日志但不中断执行
        console.error('Failed to fetch cb quote:', error)
      }
    } else {
      console.warn('cbQuote not initialized or fetchQuote method not available')
    }
  } else {
    // 股票或ETF模式保持原有逻辑
    try {
      const store = marketStore.value
      if (store && typeof store.fetchQuote === 'function') {
        await store.fetchQuote(props.symbol, props.market)
      } else {
        console.warn('Store or fetchQuote method not available')
      }
    } catch (error: any) {
      // 忽略请求取消错误，这是正常现象
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        return;
      }
      // 对于其他错误，记录日志但不中断执行
      console.error('Failed to fetch quote:', error)
    }
  }
}

// 重试获取数据
const retryFetch = () => {
  fetchQuote()
}

// 处理移除事件
const handleRemove = () => {
  emit('remove', props.symbol)
}

// 自动刷新定时器
let refreshInterval: number | null = null

const startAutoRefresh = () => {
  // 先清除现有的定时器
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }

  refreshInterval = window.setInterval(() => {
    fetchQuote()
  }, props.autoRefreshInterval)
}

const stopAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
}

// 组件挂载时获取数据并启动自动刷新
onMounted(async () => {
  // 初始化 cbQuote（如果是可转债模式）
  if (props.isCbMode) {
    try {
      const useCbQuoteModule = await import('./useCbQuote').catch((err) => {
        console.error('[MonitorItemCard] Failed to import useCbQuote:', err)
        return null
      })
      if (useCbQuoteModule?.useCbQuote) {
        // useCbQuote 会在初始化时立即调用 fetchQuote，所以不需要再次调用
        cbQuote.value = useCbQuoteModule.useCbQuote(props.symbol, props.market, {
          autoRefreshInterval: props.autoRefreshInterval,
          maxRetries: 2
        })
        // 可转债模式下，useCbQuote 已经自动启动了刷新，不需要手动启动
      } else {
        console.error('[MonitorItemCard] useCbQuote module not found')
      }
    } catch (error) {
      console.error('[MonitorItemCard] Failed to load useCbQuote:', error)
    }
  } else {
    // 股票或ETF模式下，延迟执行第一次数据获取
    // 使用稍长的延迟，确保 WebSocket 订阅已完成
    setTimeout(() => {
      fetchQuote()
    }, 300);

    // 延迟启动自动刷新，确保第一次手动获取完成
    // ETF模式下也会启动自动刷新，但主要依赖WebSocket实时更新
    setTimeout(() => {
      startAutoRefresh()
    }, 800);
  }
})

// 组件卸载时停止自动刷新
onUnmounted(() => {
  stopAutoRefresh()

  // 可转债模式下清理 useCbQuote 资源
  if (props.isCbMode && cbQuote.value) {
    try {
      // 优先使用 dispose 方法进行完整清理
      if (typeof cbQuote.value.dispose === 'function') {
        cbQuote.value.dispose()
      } else if (typeof cbQuote.value.stopAutoRefresh === 'function') {
        // 降级处理：如果没有 dispose 方法，只停止自动刷新
        cbQuote.value.stopAutoRefresh()
      }
    } catch (error) {
      console.warn('Failed to dispose cbQuote:', error)
    }
  }

  // 取消正在进行的请求
  if (!props.isCbMode) {
    // 股票或ETF模式下取消请求
    const store = marketStore.value
    if (store && typeof store === 'object' && 'invalidateSymbol' in store) {
      // @ts-ignore
      store.invalidateSymbol(props.symbol, props.market)
    }
  }
})

// 监听props变化
watch(() => [props.symbol, props.market], () => {
  // 添加防抖，避免过于频繁的请求
  setTimeout(() => {
    fetchQuote()
  }, 100);
}, { immediate: false }) // 改为不立即执行，避免与onMounted冲突

// 监听store中的数据变化
watch(() => marketStore.value?.quotes?.[`${props.symbol}:${props.market}`], () => {
}, { immediate: true })

// 监听可转债数据变化（条件监听）
watch(
  () => props.isCbMode && cbQuote.value?.quote,
  () => {
    // 数据变化时自动更新
  },
  { deep: true, immediate: true }
)

// 监听 loading 状态变化（条件监听）
watch(
  () => props.isCbMode && cbQuote.value?.loading,
  () => {
    // 加载状态变化时自动更新
  },
  { deep: true, immediate: true }
)

// 监听 error 状态变化（条件监听）
watch(
  () => props.isCbMode && cbQuote.value?.error,
  () => {
    // 错误状态变化时自动更新
  },
  { deep: true, immediate: true }
)
</script>

<template>
  <el-card class="monitor-item-card" shadow="hover">
    <div class="card-content">
      <!-- 第一行：代码、名称、市场、删除按钮 -->
      <div class="row first-row">
        <div class="symbol-info">
          <span class="symbol">{{ symbol }}</span>
          <!-- 显示股票名称 -->
          <span v-if="stockName" class="stock-name">{{ stockName }}</span>
          <el-tag :type="market === 'SH' ? 'success' : 'warning'" size="small">
            {{ market === 'SH' ? '沪市' : '深市' }}
          </el-tag>
        </div>
        <el-button
          type="danger"
          size="small"
          circle
          @click="handleRemove"
        >
          <el-icon><Close /></el-icon>
        </el-button>
      </div>

      <!-- 第二行：价格、涨跌额、涨跌幅 -->
      <div v-if="quoteData" class="row second-row">
        <span class="price" :class="priceChangeClass">{{ formatPrice }}</span>
        <span class="change-amount" :class="priceChangeClass">{{ formatChangeAmount }}</span>
        <span class="change-percent" :class="priceChangeClass">{{ formatChange }}</span>
      </div>

      <!-- 第三行：成交量和成交额 -->
      <div v-if="quoteData" class="row third-row">
        <span class="volume-info">
          <span class="volume-label">成交量:</span>
          <span class="volume-value">{{ formatVolume }}</span>
        </span>
        <span class="amount-info">
          <span class="amount-label">成交额:</span>
          <span class="amount-value">{{ formatAmount }}</span>
        </span>
      </div>

      <!-- 第四行：更新时间 -->
      <div v-if="quoteData" class="row fourth-row">
        <span class="update-time">{{ formatUpdateTime }}</span>
      </div>

      <!-- 加载和错误状态 -->
      <div v-else class="loading-state">
        <!-- 显示加载状态（正在加载或 store 未初始化） -->
        <el-skeleton v-if="loading || !isStoreInitialized" :rows="4" animated />
        <!-- 显示错误状态（有明确的错误信息） -->
        <div v-else-if="error" class="error-state">
          <el-icon class="error-icon"><Warning /></el-icon>
          <span class="error-text">{{ error }}</span>
          <el-button size="small" type="primary" @click="retryFetch" link>重试</el-button>
        </div>
        <!-- 等待数据加载（store 已初始化，但没有数据，也没有错误） -->
        <div v-else class="loading-state">
          <el-skeleton :rows="4" animated />
          <p style="margin-top: 10px; color: #909399; font-size: 12px;">
            正在加载数据...
            <br />
            <span v-if="isCbMode">可转债模式</span>
            <span v-else-if="isEtfMode">ETF模式</span>
            <span v-else>股票模式</span>
          </p>
        </div>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.monitor-item-card {
  margin-bottom: 16px;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.monitor-item-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
}

.row {
  display: flex;
  align-items: center;
}

/* 第一行样式 */
.first-row {
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.symbol-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.symbol {
  font-weight: bold;
  font-size: 16px;
}

.stock-name {
  font-size: 14px;
  color: #606266;
}

/* 第二行样式 */
.second-row {
  justify-content: space-between;
  align-items: baseline;
  padding: 8px 0;
}

.price {
  font-size: 24px;
  font-weight: bold;
  flex: 2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.change-amount {
  font-size: 16px;
  font-weight: bold;
  min-width: 80px;
  text-align: center;
  flex: 1;
}

.change-percent {
  font-size: 16px;
  font-weight: bold;
  min-width: 80px;
  text-align: right;
  flex: 1;
}

/* 第三行样式 */
.third-row {
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #606266;
  padding: 4px 0;
}

.volume-info,
.amount-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.volume-label,
.amount-label {
  font-weight: 500;
  color: #606266;
}

.volume-value,
.amount-value {
  font-weight: bold;
  color: #303133;
}

/* 第四行样式 */
.fourth-row {
  justify-content: center;
  padding-top: 4px;
  border-top: 1px solid #f0f0f0;
}

.update-time {
  text-align: center;
  font-size: 12px;
  color: #909399;
}

.loading-state {
  min-height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #f56c6c;
  min-height: 120px;
  justify-content: center;
  text-align: center;
}

.error-icon {
  font-size: 24px;
}

.error-text {
  font-size: 14px;
  text-align: center;
}

.positive {
  color: #f56c6c;
}

.negative {
  color: #67c23a;
}

.neutral {
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-content {
    padding: 12px;
  }

  .symbol {
    font-size: 14px;
  }

  .price {
    font-size: 20px;
  }

  .change-amount,
  .change-percent {
    font-size: 14px;
    min-width: 70px;
  }

  .symbol-info {
    gap: 6px;
  }
}
</style>
