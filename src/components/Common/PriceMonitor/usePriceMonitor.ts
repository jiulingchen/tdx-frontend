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
    autoRefreshInterval = 2000, // 再提升为2秒，确保更快刷新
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
                  // 如果是请求被取消（重复请求去重），不记录为错误
                  if (error?.code === 'ERR_CANCELED' || 
                      error?.name === 'CanceledError' || 
                      error?.message === 'canceled' || 
                      error?.message?.includes('canceled')) {
                    // 静默处理取消的请求，这是正常的去重行为
                    return null
                  }
                  
                  // 对于单个标的的错误，记录但不抛出，让其他标的继续刷新
                  console.warn(`刷新 ${symbol}:${market} 失败:`, error?.message || error)
                  // 错误已经由 store 设置到 errors 中，这里不需要再次处理
                  return null
                })
              )
            )
            
            // 统计成功和失败的数量（排除canceled请求）
            const succeeded = results.filter(r => r.status === 'fulfilled' && r.value !== null).length
            const failed = results.filter(r => {
              if (r.status === 'rejected') {
                const error = r.reason
                // 排除canceled错误
                if (error?.code === 'ERR_CANCELED' || 
                    error?.name === 'CanceledError' || 
                    error?.message === 'canceled' || 
                    error?.message?.includes('canceled')) {
                  return false
                }
                return true
              }
              return r.status === 'fulfilled' && r.value === null
            }).length
            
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
          if (!marketStore || !marketStore.quotes || !marketStore.errors) {
            console.warn('[PriceMonitor-ETF] Store未初始化，跳过更新')
            return
          }
          
          Object.keys(quotes).forEach(symbol => {
            const quote = quotes[symbol]
            if (quote) {
              // 处理symbol可能包含市场前缀的情况
              const cleanSymbol = symbol.replace(/^(SH|SZ)/, '')
              
              // 字段映射：使用 ?? 而不是 ||，避免0值被误判
              const lastPriceRaw = quote.last_price ?? quote.lastPrice ?? quote.last
              const prevCloseRaw = quote.pre_close ?? quote.preClose ?? quote.prevClose ?? quote.preClosePrice
              const openRaw = quote.open ?? quote.open_price
              const highRaw = quote.high ?? quote.high_price
              const lowRaw = quote.low ?? quote.low_price
              const amountRaw = quote.amount ?? quote.turnover
              
              // 数值转换：确保正确处理数字类型（包括0值）
              const lastNum = typeof lastPriceRaw === 'string' 
                ? (isNaN(parseFloat(lastPriceRaw)) ? undefined : parseFloat(lastPriceRaw))
                : (typeof lastPriceRaw === 'number' ? lastPriceRaw : undefined)
              const prevCloseNum = typeof prevCloseRaw === 'string'
                ? (isNaN(parseFloat(prevCloseRaw)) ? undefined : parseFloat(prevCloseRaw))
                : (typeof prevCloseRaw === 'number' ? prevCloseRaw : undefined)
              const openNum = typeof openRaw === 'string'
                ? (isNaN(parseFloat(openRaw)) ? undefined : parseFloat(openRaw))
                : (typeof openRaw === 'number' ? openRaw : undefined)
              const highNum = typeof highRaw === 'string'
                ? (isNaN(parseFloat(highRaw)) ? undefined : parseFloat(highRaw))
                : (typeof highRaw === 'number' ? highRaw : undefined)
              const lowNum = typeof lowRaw === 'string'
                ? (isNaN(parseFloat(lowRaw)) ? undefined : parseFloat(lowRaw))
                : (typeof lowRaw === 'number' ? lowRaw : undefined)
              const volumeNum = typeof quote.volume === 'string'
                ? (isNaN(parseFloat(quote.volume)) ? 0 : parseFloat(quote.volume))
                : (typeof quote.volume === 'number' ? quote.volume : 0)
              const amountNum = typeof amountRaw === 'string'
                ? (isNaN(parseFloat(amountRaw)) ? 0 : parseFloat(amountRaw))
                : (typeof amountRaw === 'number' ? amountRaw : 0)
              
              // 确保数据格式正确（适配字段映射）
              const processedQuote: Schemas.Quote = {
                symbol: cleanSymbol,
                name: quote.name || '',
                market: quote.market || 'SZ',
                // 使用转换后的数值，如果为undefined则使用0（但会在显示时检查）
                last: lastNum !== undefined ? lastNum : 0,
                pre_close: prevCloseNum !== undefined ? prevCloseNum : 0,
                open: openNum !== undefined ? openNum : 0,
                high: highNum !== undefined ? highNum : 0,
                low: lowNum !== undefined ? lowNum : 0,
                volume: volumeNum,
                amount: amountNum,
                timestamp: quote.timestamp || new Date().toISOString()
              }
              
              // 根据监控列表确定市场
              // 注意：需要匹配监控列表中的symbol（可能包含或不包含市场前缀）
              const monitoredItem = monitoredSymbols.value.find(item => {
                if (!item.isEtf) return false
                // 处理symbol可能包含市场前缀的情况
                const itemSymbol = item.symbol.replace(/^(SH|SZ)/, '')
                // 同时检查原始symbol和cleanSymbol
                return (itemSymbol === cleanSymbol || itemSymbol === symbol || item.symbol === symbol || item.symbol === cleanSymbol)
              })
              
              // 如果找不到匹配项，尝试使用quote中的market信息
              let market = 'SZ'
              if (monitoredItem) {
                market = monitoredItem.market
              } else if (quote.market) {
                market = quote.market
              } else if (processedQuote.market) {
                market = processedQuote.market
              }
              
              // 使用监控列表中的symbol（保持原始格式）或cleanSymbol作为key的一部分
              // 确保key格式与 MonitorItemCard 中使用的格式一致：`${symbol}:${market}`
              const keySymbol = monitoredItem ? monitoredItem.symbol.replace(/^(SH|SZ)/, '') : cleanSymbol
              const key = `${keySymbol}:${market}`
              
              // 确保processedQuote包含所有必要的字段，特别是last字段
              // 如果lastNum为undefined，不要设置为0，而是保持undefined，让显示逻辑处理
              const finalQuote: Schemas.Quote = {
                ...processedQuote,
                // 确保last字段正确设置（如果为undefined，不设置为0）
                last: lastNum !== undefined ? lastNum : (processedQuote.last || 0)
              }
              
              // 使用对象属性更新，确保响应式更新
              if (marketStore.quotes[key]) {
                Object.assign(marketStore.quotes[key], finalQuote)
                // 强制触发响应式更新（通过重新赋值）
                marketStore.quotes[key] = { ...marketStore.quotes[key] }
              } else {
                marketStore.quotes[key] = { ...finalQuote }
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
    function normalizeSymbolCode(symbol: string): string {
      if (!symbol) return ''
      if ((symbol.startsWith('SZ') || symbol.startsWith('SH')) && symbol.length > 2) return symbol.slice(2)
      return symbol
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
      // 提取symbols部分用于WebSocket订阅（只保留证券代码，不带市场前缀）
      const symbolsOnly = stockSymbols
        .map(s => s.split(':')[0])
        .map(symbol => normalizeSymbolCode(symbol))
        .filter(Boolean) as string[]
      
      // 先取消之前的订阅
      batchQuotesWsApi.unsubscribeQuotes()
      
      batchQuotesWsApi.subscribeQuotes(symbolsOnly, {
        onQuotesUpdate: (quotes: Record<string, Quote>) => {
          // 更新store中的数据
          if (!marketStore || !marketStore.quotes || !marketStore.errors) {
            console.warn('[PriceMonitor] Store未初始化，跳过更新')
            return
          }
          
          Object.keys(quotes).forEach(symbol => {
            const quote = quotes[symbol]
            if (quote) {
              // 适配数据格式：确保字段映射正确
              const adaptedQuote: Quote = {
                ...quote,
                // 字段映射：后端返回 last_price，前端使用 last
                last: quote.last_price || quote.lastPrice || quote.last || 0,
                // 确保 pre_close 字段存在
                pre_close: quote.pre_close || quote.preClose || quote.prevClose || 0,
                // 确保其他字段也存在
                open: quote.open || quote.open_price || 0,
                high: quote.high || quote.high_price || 0,
                low: quote.low || quote.low_price || 0,
                volume: quote.volume || 0,
                amount: quote.amount || 0,
                timestamp: quote.timestamp || new Date().toISOString(),
                symbol: quote.symbol || symbol,
                name: quote.name || '',
                market: quote.market || 'SZ'
              }
              
              // 在股票模式下，我们需要确保key格式为`${symbol}:${market}`
              // 从监控列表中找到对应的market信息
              const monitoredItem = monitoredSymbols.value.find(item => {
                // 处理symbol可能包含市场前缀的情况
                const itemSymbol = item.symbol.replace(/^(SH|SZ)/, '')
                const quoteSymbol = adaptedQuote.symbol.replace(/^(SH|SZ)/, '')
                return itemSymbol === quoteSymbol && !item.isCb
              })
              
              if (monitoredItem) {
                const key = `${monitoredItem.symbol}:${monitoredItem.market}`
                // 使用对象属性更新，确保响应式更新
                if (marketStore.quotes[key]) {
                  // 合并更新，确保触发响应式
                  Object.assign(marketStore.quotes[key], adaptedQuote)
                  // 强制触发响应式更新（通过重新赋值）
                  marketStore.quotes[key] = { ...marketStore.quotes[key] }
                } else {
                  marketStore.quotes[key] = { ...adaptedQuote }
                }
                marketStore.errors[key] = null
              } else {
                // 如果找不到对应的监控项，尝试从quote中获取market信息
                const market = adaptedQuote.market || 'SZ'
                // 处理symbol可能包含市场前缀的情况
                const cleanSymbol = adaptedQuote.symbol.replace(/^(SH|SZ)/, '')
                const key = `${cleanSymbol}:${market}`
                // 使用对象属性更新，确保响应式更新
                if (marketStore.quotes[key]) {
                  Object.assign(marketStore.quotes[key], adaptedQuote)
                  // 强制触发响应式更新
                  marketStore.quotes[key] = { ...marketStore.quotes[key] }
                } else {
                  marketStore.quotes[key] = { ...adaptedQuote }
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
        console.error('[PriceMonitor] CB_BATCH_QUOTES_WS_API not registered in serviceRegistry')
        ElMessage.error('可转债实时行情服务未初始化，请刷新页面或稍后重试')
        return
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
              // 根据监控列表确定市场，确保与 MonitorItemCard 使用的 key 一致
              const monitoredItem = monitoredSymbols.value.find(item => item.symbol === symbol && item.isCb)
              const market = monitoredItem ? monitoredItem.market : (quote.market === 'SH' || quote.market === 'SZ' ? quote.market : 'SZ')

              // 确保可转债数据格式正确
              const processedQuote: any = {
                ...quote,
                symbol: quote.symbol || symbol,
                name: quote.name || '',
                market, // 使用监控列表中的市场，确保 key 对齐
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
              const key = `${symbol}:${market}`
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
          console.error('Cb WebSocket error in PriceMonitor:', err)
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
    
    // 设置定时轮询（每2秒轮询一次）
    etfHttpPollingInterval = setInterval(() => {
      fetchEtfQuotesViaHttp()
    }, 2000)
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
            
            // 字段映射：使用 ?? 而不是 ||，避免0值被误判
            const lastPriceRaw = quote.last_price ?? quote.lastPrice ?? quote.last
            const prevCloseRaw = quote.pre_close ?? quote.preClose ?? quote.prevClose ?? quote.preClosePrice
            const openRaw = quote.open ?? quote.open_price
            const highRaw = quote.high ?? quote.high_price
            const lowRaw = quote.low ?? quote.low_price
            const amountRaw = quote.amount ?? quote.turnover
            
            // 数值转换：确保正确处理数字类型（包括0值）
            const lastNum = typeof lastPriceRaw === 'string' 
              ? (isNaN(parseFloat(lastPriceRaw)) ? undefined : parseFloat(lastPriceRaw))
              : (typeof lastPriceRaw === 'number' ? lastPriceRaw : undefined)
            const prevCloseNum = typeof prevCloseRaw === 'string'
              ? (isNaN(parseFloat(prevCloseRaw)) ? undefined : parseFloat(prevCloseRaw))
              : (typeof prevCloseRaw === 'number' ? prevCloseRaw : undefined)
            const openNum = typeof openRaw === 'string'
              ? (isNaN(parseFloat(openRaw)) ? undefined : parseFloat(openRaw))
              : (typeof openRaw === 'number' ? openRaw : undefined)
            const highNum = typeof highRaw === 'string'
              ? (isNaN(parseFloat(highRaw)) ? undefined : parseFloat(highRaw))
              : (typeof highRaw === 'number' ? highRaw : undefined)
            const lowNum = typeof lowRaw === 'string'
              ? (isNaN(parseFloat(lowRaw)) ? undefined : parseFloat(lowRaw))
              : (typeof lowRaw === 'number' ? lowRaw : undefined)
            const volumeNum = typeof quote.volume === 'string'
              ? (isNaN(parseFloat(quote.volume)) ? 0 : parseFloat(quote.volume))
              : (typeof quote.volume === 'number' ? quote.volume : 0)
            const amountNum = typeof amountRaw === 'string'
              ? (isNaN(parseFloat(amountRaw)) ? 0 : parseFloat(amountRaw))
              : (typeof amountRaw === 'number' ? amountRaw : 0)
            
            // 确保数据格式正确
            const processedQuote: Schemas.Quote = {
              symbol: quote.symbol || symbol,
              name: quote.name || '',
              market: quote.market || monitoredItem.market,
              // 使用转换后的数值，如果为undefined则使用0（但会在显示时检查）
              last: lastNum !== undefined ? lastNum : 0,
              pre_close: prevCloseNum !== undefined ? prevCloseNum : 0,
              open: openNum !== undefined ? openNum : 0,
              high: highNum !== undefined ? highNum : 0,
              low: lowNum !== undefined ? lowNum : 0,
              volume: volumeNum,
              amount: amountNum,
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
    // 断开WebSocket连接（使用try-catch避免在连接中关闭时的错误）
    if (batchQuotesWsApi) {
      try {
        batchQuotesWsApi.unsubscribeQuotes()
      } catch (error) {
        console.warn('[PriceMonitor] 关闭股票WebSocket时出错:', error)
      }
    }
    if (cbBatchQuotesWsApi) {
      try {
        cbBatchQuotesWsApi.unsubscribeQuotes()
      } catch (error) {
        console.warn('[PriceMonitor] 关闭可转债WebSocket时出错:', error)
      }
    }
    if (etfBatchQuotesWsApi) {
      try {
        etfBatchQuotesWsApi.unsubscribeQuotes()
      } catch (error) {
        console.warn('[PriceMonitor] 关闭ETF WebSocket时出错:', error)
      }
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