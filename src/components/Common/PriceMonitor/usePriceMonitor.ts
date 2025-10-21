import { onMounted, onUnmounted, ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useQuoteStore } from '@/modules/market/quoteStore'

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
    autoRefreshInterval = 15000, // 增加到15秒，避免过于频繁的请求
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
  
  // 根据模式过滤监控标的
  const monitoredSymbols = computed(() => {
    return allMonitoredSymbols.value.filter(item => {
      // 如果是可转债模式，只显示可转债标的
      if (isCbMode) {
        return item.isCb === true
      }
      // 如果是股票模式，只显示非可转债标的
      else {
        return !item.isCb || item.isCb === false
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
    if (refreshing.value) return
    refreshing.value = true

    try {
      // 刷新所有监控标的的行情数据
      const symbols = monitoredSymbols.value.map(item => ({ symbol: item.symbol, market: item.market }))
      if (symbols.length > 0) {
        if (isCbMode) {
          // 可转债模式下需要使用不同的刷新逻辑
          // 这里我们暂时保持原有逻辑，让每个MonitorItemCard自己刷新
          console.log('[usePriceMonitor] 可转债模式下，让每个MonitorItemCard自己刷新');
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

  // 自动刷新定时器
  let refreshInterval: number | null = null

  const startAutoRefresh = () => {
    if (refreshInterval) return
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

  // 组件挂载时启动自动刷新
  onMounted(() => {
    startAutoRefresh()
  })

  // 组件卸载时停止自动刷新
  onUnmounted(() => {
    stopAutoRefresh()
  })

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