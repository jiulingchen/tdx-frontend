import { onMounted, onUnmounted, ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { serviceRegistry, SERVICE_KEYS, type IBatchQuotesWsApi, type ICbBatchQuotesWsApi, type IEtfBatchQuotesWsApi } from '@/core'
import type { Schemas } from '@/types/generated/api-types'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

export interface MonitoredSymbol {
  symbol: string
  market: 'SH' | 'SZ'
  name?: string
  isCb?: boolean // 添加可转债标志
  isEtf?: boolean // 添加ETF标志
}

export interface PriceMonitorOptions {
  storageKey?: string
  autoRefreshInterval?: number
  isCbMode?: boolean // 添加可转债模式标志
  isEtfMode?: boolean // 添加ETF模式标志
}

export function usePriceMonitor(options: PriceMonitorOptions = {}) {
  const {
    storageKey = 'tdx-monitored-symbols',
    autoRefreshInterval = 30000, // 增加到30秒，避免过于频繁的请求
    isCbMode = false, // 默认为股票模式
    isEtfMode = false // 默认为非ETF模式
  } = options

  // store 按模式选择（同步导入，确保在使用前已初始化）
  // 注意：Pinia store 是同步的，可以直接导入
  // 使用条件导入，根据模式动态选择 store
  let marketStore: any = null
  
  // 同步初始化 store（Pinia store 是同步的）
  const initStore = async () => {
    try {
      if (isEtfMode) {
        // 导入 ETF store
        const { useEtfQuoteStore } = await import('@/modules/etf/etfQuoteStore')
        marketStore = useEtfQuoteStore()
      } else {
        // 导入 Market store
        const { useQuoteStore } = await import('@/modules/market/quoteStore')
        marketStore = useQuoteStore()
      }
    } catch (error) {
      console.error('Failed to initialize store:', error)
      ElMessage.error('初始化行情数据存储失败')
    }
  }
  
  // 立即初始化 store（在 composable 初始化时）
  initStore()
  
  // 确保 store 已初始化的辅助函数
  const ensureStoreInitialized = async (): Promise<boolean> => {
    if (!marketStore) {
      // 如果 store 还未初始化，等待初始化完成
      await initStore()
      if (!marketStore) {
        console.warn('Store not initialized yet')
        return false
      }
    }
    return true
  }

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
      if (isCbMode) return item.isCb === true
      if (isEtfMode) return item.isEtf === true
      return !item.isCb && !item.isEtf // 普通模式只显示非CB和非ETF
    })
  })

  // 方法
  const addSymbol = () => {
    showAddForm.value = true
    newSymbol.value = ''
    newMarket.value = 'SZ'
  }

  // 修改addSymbolToList逻辑，区分ETF
  const addSymbolToList = () => {
    const symbol = newSymbol.value.trim().toUpperCase()
    if (!symbol) return
    if (allMonitoredSymbols.value.some((item: MonitoredSymbol) => item.symbol === symbol)) {
      ElMessage.warning('该标的已在监控列表中')
      return
    }
    const newItem: MonitoredSymbol = {
      symbol,
      market: newMarket.value,
      isCb: isCbMode,
      isEtf: isEtfMode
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
    
    // 确保 store 已初始化
    const isReady = await ensureStoreInitialized()
    if (!isReady) {
      ElMessage.warning('Store 未初始化，请稍后再试')
      return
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
          // 股票或ETF模式下使用原有逻辑
          if (marketStore && marketStore.fetchQuote) {
            // 使用 Promise.allSettled 而不是 Promise.all，这样即使某个请求失败，其他请求也能完成
            const results = await Promise.allSettled(
              symbols.map(({ symbol, market }) => 
                marketStore.fetchQuote(symbol, market).catch(error => {
                  // 对于单个标的的错误，记录但不抛出，让其他标的继续刷新
                  console.warn(`刷新 ${symbol}:${market} 失败:`, error?.message || error)
                  // 错误已经由 store 设置到 errors 中，这里不需要再次处理
                  return null
                })
              )
            )
            
            // 统计成功和失败的数量
            const succeeded = results.filter(r => r.status === 'fulfilled' && r.value !== null).length
            const failed = results.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && r.value === null)).length
            
            // 如果有失败的请求，显示警告（但不阻止整个刷新）
            if (failed > 0 && succeeded === 0) {
              // 所有请求都失败了
              ElMessage.warning(`刷新失败：${failed} 个标的无法获取数据`)
            } else if (failed > 0) {
              // 部分请求失败
              console.warn(`部分刷新失败：${failed} 个标的无法获取数据，${succeeded} 个标的刷新成功`)
            }
          } else {
            console.warn('marketStore.fetchQuote is not available')
          }
        }
      }
    } catch (error) {
      console.error('Refresh all error:', error)
      // 不显示错误消息，因为单个标的的错误已经在 Promise.allSettled 中处理了
    } finally {
      refreshing.value = false
    }
  }

  // 订阅WebSocket逻辑增加ETF分支
  const subscribeWebSocketQuotes = async () => {
    // 确保 store 已初始化
    const isReady = await ensureStoreInitialized()
    if (!isReady) {
      console.warn('Store not initialized, skip WebSocket subscription')
      return
    }
    
    // ETF监控
    const etfSymbols = monitoredSymbols.value.filter(item => item.isEtf).map(item => `${item.symbol}:${item.market}`)
    // 股票、可转债逻辑维持原状
    if (isEtfMode && etfSymbols.length > 0) {
      // 通过依赖注入获取ETF批量报价WebSocket API服务，避免直接依赖
      const etfBatchQuotesWsApi = serviceRegistry.get<IEtfBatchQuotesWsApi>(SERVICE_KEYS.ETF_BATCH_QUOTES_WS_API)
      if (!etfBatchQuotesWsApi) {
        console.error('ETF批量报价WebSocket API服务未注册')
        // 如果SSE服务不可用，直接使用HTTP轮询
        startEtfHttpPolling()
        return
      }
      const etfSymbolsOnly = etfSymbols.map(s => s.split(':')[0]).filter(Boolean) as string[]
      
      // 订阅SSE连接并获取服务实例
      const etfBatchQuotesWsService = etfBatchQuotesWsApi.subscribeQuotes(etfSymbolsOnly, {
        onQuotesUpdate: (quotes: Record<string, Schemas.Quote>) => {
          if (!marketStore || !marketStore.quotes || !marketStore.errors) return
          Object.keys(quotes).forEach(symbol => {
            const quote = quotes[symbol]
            if (quote) {
              // 确保数据格式正确
              const processedQuote: Schemas.Quote = {
                symbol: quote.symbol || symbol,
                name: quote.name || '',
                market: quote.market || 'SZ',
                last: quote.last !== undefined ? quote.last : 0,
                pre_close: quote.pre_close !== undefined ? quote.pre_close : 0,
                open: quote.open !== undefined ? quote.open : 0,
                high: quote.high !== undefined ? quote.high : 0,
                low: quote.low !== undefined ? quote.low : 0,
                volume: quote.volume !== undefined ? quote.volume : 0,
                amount: quote.amount !== undefined ? quote.amount : 0,
                timestamp: quote.timestamp || new Date().toISOString()
              }
              
              const monitoredItem = monitoredSymbols.value.find(item => item.symbol === symbol && item.isEtf)
              const key = monitoredItem ? `${symbol}:${monitoredItem.market}` : `${symbol}:${processedQuote.market}`
              
              // 使用对象属性更新，确保响应式更新
              if (marketStore.quotes[key]) {
                Object.assign(marketStore.quotes[key], processedQuote)
              } else {
                marketStore.quotes[key] = processedQuote
              }
              marketStore.errors[key] = null
            }
          })
        },
        onError: (err: Error) => {
          // 如果是fallback错误，静默启动HTTP轮询（不显示错误）
          if (err.message.includes('回退到HTTP') || err.message.includes('HTTP轮询模式')) {
            // 停止SSE连接
            etfBatchQuotesWsApi.unsubscribeQuotes()
            // 启动HTTP轮询（静默，不显示错误）
            startEtfHttpPolling()
            // 清除错误状态，因为HTTP轮询会正常工作
            if (marketStore && marketStore.errors) {
              etfSymbols.forEach(symbolWithMarket => {
                const [symbol, market] = symbolWithMarket.split(':')
                marketStore.errors[`${symbol}:${market}`] = null
              })
            }
            return
          }
          
          // 其他错误（如422等），也尝试启动HTTP轮询作为降级方案
          // 但不显示错误消息，因为HTTP轮询可以正常工作
          if (err.message.includes('SSE连接错误') || err.message.includes('422')) {
            // 延迟启动HTTP轮询，给SSE一些重试时间
            setTimeout(() => {
              if (etfBatchQuotesWsService && etfBatchQuotesWsService.isFallbackToHttp && etfBatchQuotesWsService.isFallbackToHttp()) {
                etfBatchQuotesWsApi.unsubscribeQuotes()
                startEtfHttpPolling()
                // 清除错误状态
                if (marketStore && marketStore.errors) {
                  etfSymbols.forEach(symbolWithMarket => {
                    const [symbol, market] = symbolWithMarket.split(':')
                    marketStore.errors[`${symbol}:${market}`] = null
                  })
                }
              }
            }, 2000)
            return
          }
          
          // 真正的错误才显示
          console.warn('ETF SSE连接错误（将使用HTTP轮询）:', err.message)
        },
        onOpen: () => {
          // SSE连接成功，停止HTTP轮询
          stopEtfHttpPolling()
          // 清除错误状态
          if (marketStore && marketStore.errors) {
            etfSymbols.forEach(symbolWithMarket => {
              const [symbol, market] = symbolWithMarket.split(':')
              marketStore.errors[`${symbol}:${market}`] = null
            })
          }
        },
        onClose: () => {
          // SSE连接关闭，启动HTTP轮询
          startEtfHttpPolling()
        }
      })
      
      // 延迟检查是否已经fallback到HTTP（给SSE连接一些时间，特别是422错误）
      setTimeout(() => {
        // 如果SSE服务已fallback到HTTP，则启动HTTP轮询
        if (etfBatchQuotesWsService && etfBatchQuotesWsService.isFallbackToHttp && etfBatchQuotesWsService.isFallbackToHttp()) {
          startEtfHttpPolling()
        }
      }, 2000)
    }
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
      // 通过依赖注入获取Market批量报价WebSocket API服务，避免直接依赖
      const batchQuotesWsApi = serviceRegistry.get<IBatchQuotesWsApi>(SERVICE_KEYS.BATCH_QUOTES_WS_API)
      if (!batchQuotesWsApi) {
        throw new Error('Market批量报价WebSocket API服务未注册')
      }
      // 提取symbols部分用于WebSocket订阅
      const symbolsOnly = stockSymbols.map(s => s.split(':')[0]).filter(Boolean) as string[]
      
      // 先取消之前的订阅
      batchQuotesWsApi.unsubscribeQuotes()
      
      batchQuotesWsApi.subscribeQuotes(symbolsOnly, {
        onQuotesUpdate: (quotes: Record<string, Quote>) => {
          // 更新store中的数据
          if (!marketStore || !marketStore.quotes || !marketStore.errors) return
          Object.keys(quotes).forEach(symbol => {
            const quote = quotes[symbol]
            if (quote) {
              // 在股票模式下，我们需要确保key格式为`${symbol}:${market}`
              // 从监控列表中找到对应的market信息
              const monitoredItem = monitoredSymbols.value.find(item => item.symbol === symbol && !item.isCb)
              if (monitoredItem) {
                const key = `${symbol}:${monitoredItem.market}`
                // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
                if (marketStore.quotes[key]) {
                  Object.assign(marketStore.quotes[key], quote)
                } else {
                  marketStore.quotes[key] = quote
                }
                marketStore.errors[key] = null
              } else {
                // 如果找不到对应的监控项，尝试从quote中获取market信息
                const market = quote.market || 'SZ'
                const key = `${symbol}:${market}`
                // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
                if (marketStore.quotes[key]) {
                  Object.assign(marketStore.quotes[key], quote)
                } else {
                  marketStore.quotes[key] = quote
                }
                marketStore.errors[key] = null
              }
            }
          })
        },
        onError: (err: Error) => {
          console.error('WebSocket error in PriceMonitor:', err)
          // 设置错误状态
          if (marketStore && marketStore.errors) {
            stockSymbols.forEach(symbolWithMarket => {
              const [symbol, market] = symbolWithMarket.split(':')
              marketStore.errors[`${symbol}:${market}`] = err.message || 'WebSocket连接错误'
            })
          }
        },
        onOpen: () => {
          // 清除错误状态
          if (marketStore && marketStore.errors) {
            stockSymbols.forEach(symbolWithMarket => {
              const [symbol, market] = symbolWithMarket.split(':')
              marketStore.errors[`${symbol}:${market}`] = null
            })
          }
        },
        onClose: () => {
          // WebSocket连接已关闭
        }
      })
    }
    
    // 处理可转债模式的WebSocket订阅
    if (cbSymbols.length > 0) {
      // 通过依赖注入获取CB批量报价WebSocket API服务，避免直接依赖
      const cbBatchQuotesWsApi = serviceRegistry.get<ICbBatchQuotesWsApi>(SERVICE_KEYS.CB_BATCH_QUOTES_WS_API)
      if (!cbBatchQuotesWsApi) {
        throw new Error('CB批量报价WebSocket API服务未注册')
      }
      // 提取symbols部分用于WebSocket订阅
      const cbSymbolsOnly = cbSymbols.map(s => s.split(':')[0]).filter(Boolean) as string[]
      
      // 先取消之前的订阅
      cbBatchQuotesWsApi.unsubscribeQuotes()
      
      cbBatchQuotesWsApi.subscribeQuotes(cbSymbolsOnly, {
        onQuotesUpdate: (quotes: Record<string, any>) => {
          // 更新store中的数据
          if (!marketStore || !marketStore.quotes || !marketStore.errors) return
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
              // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
              if (marketStore.quotes[key]) {
                Object.assign(marketStore.quotes[key], processedQuote)
              } else {
                marketStore.quotes[key] = processedQuote
              }
              marketStore.errors[key] = null
            }
          })
        },
        onError: (err: Error) => {
          console.error('Cb WebSocket error:', err)
          // 设置错误状态
          if (marketStore && marketStore.errors) {
            cbSymbols.forEach(symbolWithMarket => {
              const [symbol, market] = symbolWithMarket.split(':')
              marketStore.errors[`${symbol}:${market}`] = err.message || 'WebSocket连接错误'
            })
          }
        },
        onOpen: () => {
          // 清除错误状态
          if (marketStore && marketStore.errors) {
            cbSymbols.forEach(symbolWithMarket => {
              const [symbol, market] = symbolWithMarket.split(':')
              marketStore.errors[`${symbol}:${market}`] = null
            })
          }
        },
        onClose: () => {
          // WebSocket连接已关闭
        }
      })
    }
  }

  // 自动刷新定时器
  let refreshInterval: ReturnType<typeof setInterval> | null = null
  
  // ETF HTTP轮询定时器
  let etfHttpPollingInterval: ReturnType<typeof setInterval> | null = null

  // ETF HTTP轮询函数
  const startEtfHttpPolling = () => {
    // 如果已经在轮询，则不重复启动
    if (etfHttpPollingInterval) {
      return
    }
    
    const etfSymbols = monitoredSymbols.value.filter(item => item.isEtf)
    if (etfSymbols.length === 0) {
      return
    }
    
    // 立即执行一次
    fetchEtfQuotesViaHttp()
    
    // 设置定时轮询（每5秒轮询一次）
    etfHttpPollingInterval = setInterval(() => {
      fetchEtfQuotesViaHttp()
    }, 5000)
  }
  
  const stopEtfHttpPolling = () => {
    if (etfHttpPollingInterval) {
      clearInterval(etfHttpPollingInterval)
      etfHttpPollingInterval = null
    }
  }
  
  // 通过HTTP获取ETF报价数据
  const fetchEtfQuotesViaHttp = async () => {
    if (!marketStore) return
    
    const etfSymbols = monitoredSymbols.value.filter(item => item.isEtf)
    if (etfSymbols.length === 0) return
    
    try {
      // 通过依赖注入获取ETF批量报价API服务
      const etfBatchQuotesWsApi = serviceRegistry.get<IEtfBatchQuotesWsApi>(SERVICE_KEYS.ETF_BATCH_QUOTES_WS_API)
      if (!etfBatchQuotesWsApi) {
        return
      }
      
      const symbols = etfSymbols.map(item => item.symbol)
      const response = await etfBatchQuotesWsApi.getQuotes(symbols)
      const quotes = response.data || {}
      
      // 更新store中的数据
      Object.keys(quotes).forEach(symbol => {
        const quote = quotes[symbol]
        if (quote && marketStore.quotes && marketStore.errors) {
          const monitoredItem = etfSymbols.find(item => item.symbol === symbol)
          if (monitoredItem) {
            const key = `${symbol}:${monitoredItem.market}`
            
            // 确保数据格式正确
            const processedQuote: Schemas.Quote = {
              symbol: quote.symbol || symbol,
              name: quote.name || '',
              market: quote.market || monitoredItem.market,
              last: quote.last !== undefined ? quote.last : 0,
              pre_close: quote.pre_close !== undefined ? quote.pre_close : 0,
              open: quote.open !== undefined ? quote.open : 0,
              high: quote.high !== undefined ? quote.high : 0,
              low: quote.low !== undefined ? quote.low : 0,
              volume: quote.volume !== undefined ? quote.volume : 0,
              amount: quote.amount !== undefined ? quote.amount : 0,
              timestamp: quote.timestamp || new Date().toISOString()
            }
            
            // 使用对象属性更新，确保响应式更新
            if (marketStore.quotes[key]) {
              Object.assign(marketStore.quotes[key], processedQuote)
            } else {
              marketStore.quotes[key] = processedQuote
            }
            marketStore.errors[key] = null
          }
        }
      })
    } catch (error: any) {
      // 忽略请求取消错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        return
      }
      // 其他错误记录但不中断轮询
      console.error('ETF HTTP轮询错误:', error)
    }
  }

  const startAutoRefresh = () => {
    // 先清除现有的定时器
    if (refreshInterval) {
      clearInterval(refreshInterval)
      refreshInterval = null
    }
    
    refreshInterval = setInterval(() => {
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
    // 同时停止ETF HTTP轮询
    stopEtfHttpPolling()
  }

  // 组件挂载时启动自动刷新和WebSocket订阅
  onMounted(async () => {
    // 确保 store 已初始化后再启动
    await ensureStoreInitialized()
    startAutoRefresh()
    // 延迟订阅WebSocket，确保组件已初始化
    setTimeout(() => {
      subscribeWebSocketQuotes()
    }, 1000)
  })

  // 组件卸载时停止自动刷新和WebSocket连接
  onUnmounted(() => {
    stopAutoRefresh()
    stopEtfHttpPolling()
    // 通过依赖注入获取批量报价WebSocket API服务，避免直接依赖
    const batchQuotesWsApi = serviceRegistry.get<IBatchQuotesWsApi>(SERVICE_KEYS.BATCH_QUOTES_WS_API)
    const cbBatchQuotesWsApi = serviceRegistry.get<ICbBatchQuotesWsApi>(SERVICE_KEYS.CB_BATCH_QUOTES_WS_API)
    const etfBatchQuotesWsApi = serviceRegistry.get<IEtfBatchQuotesWsApi>(SERVICE_KEYS.ETF_BATCH_QUOTES_WS_API)
    // 断开WebSocket连接
    if (batchQuotesWsApi) {
      batchQuotesWsApi.unsubscribeQuotes()
    }
    if (cbBatchQuotesWsApi) {
      cbBatchQuotesWsApi.unsubscribeQuotes()
    }
    if (etfBatchQuotesWsApi) {
      etfBatchQuotesWsApi.unsubscribeQuotes()
    }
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