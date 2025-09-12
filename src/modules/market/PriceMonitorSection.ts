import { ref, onMounted, onUnmounted } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElNotification } from 'element-plus'
import { useQuoteStore } from '@/stores'

export interface MonitoredSymbol {
  symbol: string
  market: 'SH' | 'SZ'
}

export function usePriceMonitorSection() {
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
      const saved = localStorage.getItem('tdx-monitored-symbols')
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
      // console.error('加载监控列表失败:', error)
      ElMessage.error('加载监控列表失败')
      return []
    }
  }

  const saveMonitoredSymbols = (symbols: MonitoredSymbol[]) => {
    try {
      localStorage.setItem('tdx-monitored-symbols', JSON.stringify(symbols))
    } catch (error) {
      // console.error('保存监控列表失败:', error)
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
    if (!symbol) {
      ElMessage.warning('请输入股票代码')
      return
    }
    
    // 简单验证股票代码格式（支持6位数字或通过选择组件选择的股票）
    if (!/^[0-9]{6}$/.test(symbol) && symbol.length !== 6) {
      ElMessage.warning('股票代码格式不正确，请输入6位数字或通过搜索选择股票')
      return
    }
    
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
    marketStore.fetchQuote(symbol, newMarket.value).then(() => {
      ElNotification({
        title: '添加成功',
        message: `已添加 ${symbol} 到监控列表`,
        type: 'success',
        duration: 3000
      })
    }).catch(error => {
      // 检查是否是取消错误，如果是则忽略
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        // console.log('Quote request was canceled (this is normal):', symbol)
        return
      }
      
      // console.error('获取报价失败:', error)
      ElNotification({
        title: '添加提醒',
        message: `${symbol} 已添加到监控列表，但获取数据失败`,
        type: 'warning',
        duration: 5000
      })
    })
    
    // 重置表单
    showAddForm.value = false
    newSymbol.value = ''
    newMarket.value = 'SZ'
  }

  const cancelAdd = () => {
    showAddForm.value = false
    newSymbol.value = ''
    newMarket.value = 'SZ'
  }

  const removeSymbol = (symbol: string) => {
    const index = monitoredSymbols.value.findIndex((item: MonitoredSymbol) => item.symbol === symbol)
    if (index > -1) {
      const removedItem = monitoredSymbols.value[index]
      monitoredSymbols.value.splice(index, 1)
      saveMonitoredSymbols(monitoredSymbols.value)
      
      // 清除缓存
      marketStore.invalidateSymbol(symbol)
      
      ElNotification({
        title: '移除成功',
        message: `已移除 ${symbol} 从监控列表`,
        type: 'success',
        duration: 3000
      })
    }
  }

  const refreshAll = async () => {
    if (refreshing.value || monitoredSymbols.value.length === 0) return
    
    refreshing.value = true
    loading.value = true
    
    try {
      const promises = monitoredSymbols.value.map((item: MonitoredSymbol) => 
        marketStore.fetchQuote(item.symbol, item.market)
      )
      
      await Promise.allSettled(promises)
      
      ElNotification({
        title: '刷新完成',
        message: `已刷新 ${monitoredSymbols.value.length} 个监控标的`,
        type: 'success',
        duration: 3000
      })
    } catch (error) {
      // console.error('刷新失败:', error)
      ElNotification({
        title: '刷新失败',
        message: '部分监控标的刷新失败，请稍后重试',
        type: 'error',
        duration: 5000
      })
    } finally {
      refreshing.value = false
      loading.value = false
    }
  }

  // 自动刷新所有监控的标的
  const startAutoRefresh = () => {
    const interval = setInterval(() => {
      if (monitoredSymbols.value.length > 0 && !refreshing.value) {
        monitoredSymbols.value.forEach((item: MonitoredSymbol) => {
          marketStore.fetchQuote(item.symbol, item.market).catch(error => {
            // 忽略取消错误，这是正常现象
            if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
              return
            }
            // console.error('Auto refresh quote error:', error)
          })
        })
      }
    }, 10000) // 10秒刷新一次
    
    return interval
  }

  // 生命周期
  let refreshInterval: number | null = null
  
  onMounted(() => {
    // 加载所有监控标的的数据
    if (monitoredSymbols.value.length > 0) {
      loading.value = true
      const promises = monitoredSymbols.value.map((item: MonitoredSymbol) => 
        marketStore.fetchQuote(item.symbol, item.market)
      )
      
      Promise.allSettled(promises).finally(() => {
        loading.value = false
      })
    }
    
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
    loading,
    monitoredSymbols,
    
    // 方法
    addSymbol,
    addSymbolToList,
    cancelAdd,
    removeSymbol,
    refreshAll
  }
}