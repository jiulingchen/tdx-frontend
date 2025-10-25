import { onMounted, onUnmounted, ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useQuoteStore } from '@/modules/market/quoteStore'
// 引入批量行情WebSocket API
import { batchQuotesWsApi } from '@/modules/market/batchQuotesWsApi'
// 引入可转债批量行情WebSocket API
import { cbBatchQuotesWsApi } from '@/modules/cb/cbBatchQuotesWsApi'
import type { Schemas } from '@/types/generated/api-types'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

export interface MonitoredSymbol {
  symbol: string
  market: 'SH' | 'SZ'
  name?: string
  isCb?: boolean // 添加可转债标志
}

export interface PriceMonitorOptions {
  storageKey?: string
  autoRefreshInterval?: number
  isCbMode?: boolean // 添加可转债模式标志
}

export function usePriceMonitor(options: PriceMonitorOptions = {}) {
  const {
    storageKey = 'tdx-monitored-symbols',
    autoRefreshInterval = 30000, // 增加到30秒，避免过于频繁的请求
    isCbMode = false // 默认为股票模式
  } = options

  const marketStore = useQuoteStore()

  // 响应式状态
  const showAddForm = ref(false)
  const newSymbol = ref('')
  const newMarket = ref<'SH' | 'SZ'>('SZ')
  const refreshing = ref(false)
  const loading = ref(false)

  // 从localStorage加载监控列表
  const loadMonitoredSymbols = (): MonitoredSymbol[] => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        // 验证数据格式
        if (Array.isArray(parsed) && parsed.every(item =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.symbol === 'string' &&
          (item.market === 'SH' || item.market === 'SZ')
        )) {
          return parsed
        }
      }
      return []
    } catch (error) {
      ElMessage.error('加载监控列表失败')
      return []
    }
  }

  const saveMonitoredSymbols = (symbols: MonitoredSymbol[]) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(symbols))
    } catch (error) {
      ElMessage.error('保存监控列表失败')
    }
  }

  const allMonitoredSymbols = ref<MonitoredSymbol[]>(loadMonitoredSymbols())
  
  // 监听监控列表变化并保存到localStorage
  watch(allMonitoredSymbols, (newVal) => {
    saveMonitoredSymbols(newVal)
  }, { deep: true })
  
  // 根据模式过滤监控标的
  const monitoredSymbols = computed(() => {
    return allMonitoredSymbols.value.filter(item => {
      // 如果是可转债模式，只显示可转债标的
      if (isCbMode) {
        return item.isCb === true
      }
      // 如果是股票模式，只显示非可转债标的
      else {
        return !item.isCb
      }
    })
  })

  // 方法
  const addSymbol = () => {
    showAddForm.value = true
    newSymbol.value = ''
    newMarket.value = 'SZ'
  }

  const addSymbolToList = () => {
    const symbol = newSymbol.value.trim().toUpperCase()
    if (!symbol) return

    // 检查是否已存在
    if (allMonitoredSymbols.value.some((item: MonitoredSymbol) => item.symbol === symbol)) {
      ElMessage.warning('该标的已在监控列表中')
      return
    }

    // 添加到列表
    const newItem: MonitoredSymbol = {
      symbol,
      market: newMarket.value,
      isCb: isCbMode // 根据当前模式设置isCb标志
    }

    allMonitoredSymbols.value.push(newItem)
    saveMonitoredSymbols(allMonitoredSymbols.value)
    showAddForm.value = false
  }

  const cancelAdd = () => {
    showAddForm.value = false
  }

  const removeSymbol = (symbol: string) => {
    allMonitoredSymbols.value = allMonitoredSymbols.value.filter(item => item.symbol !== symbol)
    saveMonitoredSymbols(allMonitoredSymbols.value)
  }

  const refreshAll = async () => {
    if (refreshing.value) {
      // 刷新正在进行中，跳过本次刷新
      return;
    }
    refreshing.value = true

    try {
      // 刷新所有监控标的的行情数据
      const symbols = monitoredSymbols.value.map(item => ({ symbol: item.symbol, market: item.market }))
      if (symbols.length > 0) {
        if (isCbMode) {
          // 可转债模式下需要使用不同的刷新逻辑
          // 这里我们暂时保持原有逻辑，让每个MonitorItemCard自己刷新
        } else {
          // 股票模式下使用原有逻辑
          await Promise.all(symbols.map(({ symbol, market }) => marketStore.fetchQuote(symbol, market)))
        }
      }
    } catch (error) {
      ElMessage.error('刷新失败')
    } finally {
      refreshing.value = false
    }
  }

  // WebSocket连接状态
  let wsConnected = false
  let subscribedSymbols: string[] = []

  // 订阅WebSocket行情数据
  const subscribeWebSocketQuotes = () => {
    // 获取所有非可转债的监控标的
    const stockSymbols = monitoredSymbols.value
      .filter(item => !item.isCb)
      .map(item => `${item.symbol}:${item.market}`)
    
    // 获取所有可转债的监控标的
    const cbSymbols = monitoredSymbols.value
      .filter(item => item.isCb)
      .map(item => `${item.symbol}:${item.market}`)
    
    // 处理股票模式的WebSocket订阅
    if (stockSymbols.length > 0) {
      // 提取symbols部分用于WebSocket订阅
      const symbolsOnly = stockSymbols.map(s => s.split(':')[0]).filter(Boolean) as string[]
      
      console.log(`Subscribing to WebSocket quotes for stock symbols: ${symbolsOnly.join(',')}`)
      
      // 先取消之前的订阅
      batchQuotesWsApi.unsubscribeQuotes()
      
      batchQuotesWsApi.subscribeQuotes(symbolsOnly, {
        onQuotesUpdate: (quotes: Record<string, Quote>) => {
          console.log('Received stock quotes update:', quotes)
          // 更新store中的数据
          Object.keys(quotes).forEach(symbol => {
            const quote = quotes[symbol]
            if (quote) {
              // 在股票模式下，我们需要确保key格式为`${symbol}:${market}`
              // 从监控列表中找到对应的market信息
              const monitoredItem = monitoredSymbols.value.find(item => item.symbol === symbol && !item.isCb)
              if (monitoredItem) {
                const key = `${symbol}:${monitoredItem.market}`
                console.log(`Storing stock quote for ${key}:`, quote)
                marketStore.quotes[key] = quote
                marketStore.errors[key] = null
              } else {
                // 如果找不到对应的监控项，尝试从quote中获取market信息
                const market = quote.market || 'SZ'
                const key = `${symbol}:${market}`
                console.log(`Storing stock quote for ${key} (fallback):`, quote)
                marketStore.quotes[key] = quote
                marketStore.errors[key] = null
              }
            }
          })
        },
        onError: (err: Error) => {
          console.error('WebSocket error in PriceMonitor:', err)
          // 设置错误状态
          stockSymbols.forEach(symbolWithMarket => {
            const [symbol, market] = symbolWithMarket.split(':')
            marketStore.errors[`${symbol}:${market}`] = err.message || 'WebSocket连接错误'
          })
        },
        onOpen: () => {
          console.log('WebSocket connection opened for stock symbols:', symbolsOnly)
          wsConnected = true
          subscribedSymbols = [...symbolsOnly]
          // 清除错误状态
          stockSymbols.forEach(symbolWithMarket => {
            const [symbol, market] = symbolWithMarket.split(':')
            marketStore.errors[`${symbol}:${market}`] = null
          })
        },
        onClose: () => {
          console.log('WebSocket connection closed for stock symbols:', symbolsOnly)
          wsConnected = false
          subscribedSymbols = []
        }
      })
    }
    
    // 处理可转债模式的WebSocket订阅
    if (cbSymbols.length > 0) {
      // 提取symbols部分用于WebSocket订阅
      const cbSymbolsOnly = cbSymbols.map(s => s.split(':')[0]).filter(Boolean) as string[]
      
      console.log(`Subscribing to WebSocket quotes for cb symbols: ${cbSymbolsOnly.join(',')}`)
      
      // 先取消之前的订阅
      cbBatchQuotesWsApi.unsubscribeQuotes()
      
      cbBatchQuotesWsApi.subscribeQuotes(cbSymbolsOnly, {
        onQuotesUpdate: (quotes: Record<string, any>) => {
          console.log('Received cb quotes update:', quotes)
          // 更新store中的数据
          Object.keys(quotes).forEach(symbol => {
            const quote = quotes[symbol]
            if (quote) {
              // 确保可转债数据格式正确
              const processedQuote: any = {
                ...quote,
                symbol: quote.symbol || symbol,
                name: quote.name || '',
                market: quote.market || 'SZ', // 默认市场
                lastPrice: quote.lastPrice !== undefined ? parseFloat(quote.lastPrice) || 0 : (quote.last ? parseFloat(quote.last) || 0 : 0),
                change: quote.change !== undefined ? parseFloat(quote.change) || 0 : 0,
                changePercent: quote.changePercent !== undefined ? parseFloat(quote.changePercent) || 0 : 0,
                volume: quote.volume !== undefined ? parseFloat(quote.volume) || 0 : 0,
                turnover: quote.turnover !== undefined ? parseFloat(quote.turnover) || 0 : 
                          (quote.amount !== undefined ? parseFloat(quote.amount) || 0 : 0),
                prevClose: quote.prevClose !== undefined ? parseFloat(quote.prevClose) || 0 : 
                          (quote.pre_close !== undefined ? parseFloat(quote.pre_close) || 0 : 0),
                open: quote.open !== undefined ? parseFloat(quote.open) || 0 : 0,
                high: quote.high !== undefined ? parseFloat(quote.high) || 0 : 0,
                low: quote.low !== undefined ? parseFloat(quote.low) || 0 : 0,
                updateTime: quote.updateTime || quote.timestamp || quote.time || new Date().toISOString()
              }
              const key = `${symbol}:${processedQuote.market}`
              console.log(`Storing cb quote for ${key}:`, processedQuote)
              marketStore.quotes[key] = processedQuote
              marketStore.errors[key] = null
            }
          })
        },
        onError: (err: Error) => {
          console.error('Cb WebSocket error:', err)
          // 设置错误状态
          cbSymbols.forEach(symbolWithMarket => {
            const [symbol, market] = symbolWithMarket.split(':')
            marketStore.errors[`${symbol}:${market}`] = err.message || 'WebSocket连接错误'
          })
        },
        onOpen: () => {
          console.log('Cb WebSocket connection opened for symbols:', cbSymbolsOnly)
          wsConnected = true
          subscribedSymbols = [...cbSymbolsOnly]
          // 清除错误状态
          cbSymbols.forEach(symbolWithMarket => {
            const [symbol, market] = symbolWithMarket.split(':')
            marketStore.errors[`${symbol}:${market}`] = null
          })
        },
        onClose: () => {
          console.log('Cb WebSocket connection closed for symbols:', cbSymbolsOnly)
          wsConnected = false
          subscribedSymbols = []
        }
      })
    }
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
      if (monitoredSymbols.value.length > 0) {
        refreshAll()
      }
    }, autoRefreshInterval)
  }

  const stopAutoRefresh = () => {
    if (refreshInterval) {
      clearInterval(refreshInterval)
      refreshInterval = null
    }
  }

  // 组件挂载时启动自动刷新和WebSocket订阅
  onMounted(() => {
    startAutoRefresh()
    // 延迟订阅WebSocket，确保组件已初始化
    setTimeout(() => {
      subscribeWebSocketQuotes()
    }, 1000)
  })

  // 组件卸载时停止自动刷新和WebSocket连接
  onUnmounted(() => {
    stopAutoRefresh()
    // 断开WebSocket连接
    batchQuotesWsApi.unsubscribeQuotes()
  })

  // 监听监控列表变化，重新订阅WebSocket
  watch(monitoredSymbols, () => {
    subscribeWebSocketQuotes()
  }, { deep: true })

  return {
    // 响应式状态
    showAddForm,
    newSymbol,
    newMarket,
    refreshing,
    loading,
    monitoredSymbols,

    // 方法
    addSymbol,
    addSymbolToList,
    cancelAdd,
    removeSymbol,
    refreshAll,
    startAutoRefresh,
    stopAutoRefresh
  }
}