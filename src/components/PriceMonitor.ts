import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import RealTimeQuoteCard from './RealTimeQuoteCard.vue'
import { useQuoteStore } from '../stores/quoteStore'
import StockSelect from './StockSelect.vue'

export interface MonitoredSymbol {
  symbol: string
  market: 'SH' | 'SZ'
}

export const usePriceMonitor = () => {
  const marketStore = useQuoteStore()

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
      console.error('Failed to save monitored symbols:', error)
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
    if (monitoredSymbols.value.some(item => item.symbol === symbol)) {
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
    marketStore.fetchQuote(symbol, newMarket.value)
    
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
    const index = monitoredSymbols.value.findIndex(item => item.symbol === symbol)
    if (index > -1) {
      monitoredSymbols.value.splice(index, 1)
      saveMonitoredSymbols(monitoredSymbols.value)
      
      // 清除缓存
      marketStore.invalidateSymbol(symbol)
      
      ElMessage.success(`已移除 ${symbol} 从监控列表`)
    }
  }

  const refreshAll = async () => {
    if (refreshing.value) return
    
    refreshing.value = true
    try {
      const promises = monitoredSymbols.value.map(item => 
        marketStore.fetchQuote(item.symbol, item.market)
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
      monitoredSymbols.value.forEach(item => {
        marketStore.fetchQuote(item.symbol, item.market)
      })
    }, 10000) // 10秒刷新一次
    
    return interval
  }

  // 生命周期
  let refreshInterval: number | null = null
  
  onMounted(() => {
    // 加载所有监控标的的数据
    monitoredSymbols.value.forEach(item => {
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