import {onMounted, onUnmounted, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {serviceRegistry, SERVICE_KEYS, type IStockQuoteApiService} from '@/core'
import type {MonitoredSymbol} from './PriceMonitor.types'

export const usePriceMonitor = () => {
  // 通过依赖注入获取Quote Store服务，避免直接依赖
  // 注意：PriceMonitor需要直接访问store，所以这里使用动态导入
  const marketStore = ref<any>(null)
  
  // 初始化 store（通过动态导入，避免直接依赖）
  onMounted(async () => {
    const quoteStoreModule = await import('@/modules/market/quoteStore').catch(() => null)
    if (quoteStoreModule?.useQuoteStore) {
      marketStore.value = quoteStoreModule.useQuoteStore()
    }
  })

  // 响应式状态
  const showAddForm = ref(false)
  const newSymbol = ref('')
  const newMarket = ref<'SH' | 'SZ'>('SZ')
  const refreshing = ref(false)

  // 从localStorage加载监控列表
  const loadMonitoredSymbols = (): MonitoredSymbol[] => {
    try {
      const saved = localStorage.getItem('tdx-monitored-symbols')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  }

  const saveMonitoredSymbols = (symbols: MonitoredSymbol[]) => {
    try {
      localStorage.setItem('tdx-monitored-symbols', JSON.stringify(symbols))
    } catch (error) {
      ElMessage.error('保存监控列表失败')
    }
  }

  const monitoredSymbols = ref<MonitoredSymbol[]>(loadMonitoredSymbols())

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
    if (monitoredSymbols.value.some((item: MonitoredSymbol) => item.symbol === symbol)) {
      ElMessage.warning('该标的已在监控列表中')
      return
    }

    // 添加到列表
    const newItem: MonitoredSymbol = {
      symbol,
      market: newMarket.value
    }

    monitoredSymbols.value.push(newItem)
    saveMonitoredSymbols(monitoredSymbols.value)

    // 立即获取数据
    if (marketStore.value) {
      marketStore.value.fetchQuote(symbol, newMarket.value)
    }

    // 重置表单
    showAddForm.value = false
    newSymbol.value = ''
    newMarket.value = 'SZ'

    ElMessage.success(`已添加 ${symbol} 到监控列表`)
  }

  const cancelAdd = () => {
    showAddForm.value = false
    newSymbol.value = ''
    newMarket.value = 'SZ'
  }

  const removeSymbol = (symbol: string) => {
    const index = monitoredSymbols.value.findIndex((item: MonitoredSymbol) => item.symbol === symbol)
    if (index > -1) {
      monitoredSymbols.value.splice(index, 1)
      saveMonitoredSymbols(monitoredSymbols.value)

      // 清除缓存
      if (marketStore.value) {
        marketStore.value.invalidateSymbol(symbol)
      }

      ElMessage.success(`已移除 ${symbol} 从监控列表`)
    }
  }

  const refreshAll = async () => {
    if (refreshing.value) return

    refreshing.value = true
    try {
      const promises = monitoredSymbols.value.map((item: MonitoredSymbol) =>
        if (marketStore.value) {
          marketStore.value.fetchQuote(item.symbol, item.market)
        }
      )

      await Promise.allSettled(promises)
      ElMessage.success('刷新完成')
    } catch (error) {
      ElMessage.error('刷新失败')
    } finally {
      refreshing.value = false
    }
  }

  // 自动刷新所有监控的标的
  const startAutoRefresh = () => {
    const interval = setInterval(() => {
      monitoredSymbols.value.forEach((item: MonitoredSymbol) => {
        if (marketStore.value) {
          marketStore.value.fetchQuote(item.symbol, item.market)
        }
      })
    }, 10000) // 10秒刷新一次

    return interval
  }

  // 生命周期
  let refreshInterval: number | null = null

  onMounted(() => {
    // 加载所有监控标的的数据
    monitoredSymbols.value.forEach((item: MonitoredSymbol) => {
      marketStore.fetchQuote(item.symbol, item.market)
    })

    // 启动自动刷新
    refreshInterval = startAutoRefresh() as unknown as number
  })

  onUnmounted(() => {
    if (refreshInterval) {
      clearInterval(refreshInterval)
    }
  })

  return {
    // 响应式状态
    showAddForm,
    newSymbol,
    newMarket,
    refreshing,
    monitoredSymbols,

    // 方法
    addSymbol,
    addSymbolToList,
    cancelAdd,
    removeSymbol,
    refreshAll
  }
}