import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { marketApi } from '../marketApi'
import { marketWsApi } from '../marketWsApi'
import { useStockListStore } from '@/modules/market/stockListStore'
import { useBarStore } from '@/modules/market/barStore'
import type { Schemas } from '@/types/generated/api-types'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

export function useMarket() {
  const router = useRouter()
  const stockListStore = useStockListStore()
  
  // 查询相关状态
  const querySymbol = ref('')
  const queryMarket = ref<'SH' | 'SZ'>('SH')
  const queryStockName = ref('') // 添加股票名称状态
  const currentQuote = ref<Quote | null>(null)
  
  // UI相关状态
  const showMonitor = ref(false)
  const showBackTop = ref(false)
  const isIconRotating = ref(false)
  
  // 市场概览状态
  const overview = ref<any>({})
  
  // 股票列表相关状态
  const stockListLoading = ref(false)
  const stockListItems = ref<any[]>([])
  const stockListPage = ref(1)
  const stockListPageSize = ref(10)
  const stockListTotal = ref(0)
  const stockListKeyword = ref('')
  const listMarket = ref<'SH' | 'SZ'>('SH')
  
  // K线图相关状态
  const klineBars = ref<Schemas.Bar[]>([])
  const klineName = ref<string | undefined>(undefined) // 存储K线数据的名称
  const kCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>('day')

  const goBack = () => {
    router.back()
  }

  const clearQuery = () => {
    querySymbol.value = ''
    queryMarket.value = 'SH'
    queryStockName.value = ''
    currentQuote.value = null
    klineBars.value = []
    klineName.value = undefined
  }

  const handleQuery = async (symbol: string, market: 'SH' | 'SZ') => {
    try {
      // 更新查询符号和市场
      querySymbol.value = symbol
      queryMarket.value = market

      // 获取报价数据（使用WebSocket）
      const response = await marketWsApi.getQuote(symbol, market)
      currentQuote.value = response.data

      // 设置股票名称（如果当前没有名称，则从返回的数据中获取）
      if (!queryStockName.value && response.data && response.data.symbol) {
        // 从股票列表中查找名称
        const stockItem = stockListItems.value.find(item => item.symbol === response.data.symbol)
        if (stockItem && stockItem.name) {
          queryStockName.value = stockItem.name
        }
      }

      // 获取K线数据
      await fetchKlineData(symbol, market, kCategory.value, 'none')
    } catch (error) {
      currentQuote.value = null
    }
  }

  const fetchKlineData = async (
    symbol: string,
    market: string,
    category: string,
    adjust: string
  ) => {
    try {
      const barStore = useBarStore()
      const response = await barStore.fetchBars(symbol, market as 'SH' | 'SZ', category, 200, adjust as 'none'|'qfq'|'hfq')
      // 提取name字段（如果存在）
      if (response.name) {
        klineName.value = response.name
      }
      // 修复：直接使用返回的bars数据
      const data = response.bars || []
      // 检查数据是否有效
      if (data && Array.isArray(data) && data.length > 0) {
        // 数据质量检查
        const firstBar = data[0]
        const lastBar = data[data.length - 1]
        
        if (firstBar && lastBar && firstBar.time && lastBar.time) {
          const timeDiff = new Date(lastBar.time).getTime() - new Date(firstBar.time).getTime()
          const timeDiffMinutes = timeDiff / (1000 * 60)
          
          if (timeDiffMinutes < 1) {
            console.warn('⚠️ K线数据质量警告：', {
              category,
              timeRange: `${firstBar.time} 到 ${lastBar.time}`,
              timeDiffMinutes: timeDiffMinutes.toFixed(2),
              message: '所有K线数据都在1分钟内，可能是后端数据问题'
            })
          }
        }
        
        // 强制创建新的数组引用，确保Vue响应式系统触发更新
        klineBars.value = [...data]
        // 成功获取K线数据
      } else {
        // 如果没有数据，设置为空数组并记录日志
        klineBars.value = []
        // 未获取到K线数据
      }
    } catch (error) {
      klineBars.value = []
      console.error('fetchKlineData error:', error)
      // 获取K线数据失败
      // 可以考虑添加用户友好的错误提示
      // 例如: ElMessage.error('获取K线数据失败，请稍后重试')
    }
  }

  const handleIconHover = () => {
    isIconRotating.value = true
  }

  const handleIconLeave = () => {
    isIconRotating.value = false
  }

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  const handleScroll = () => {
    showBackTop.value = window.scrollY > 300
  }

  const refreshOverview = async () => {
    try {
      const data = await marketApi.getMarketOverview()
      overview.value = data
    } catch (error: any) {
      // 检查是否是取消错误，如果是则直接忽略（这是正常现象）
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        return
      }
      
      // 获取市场概览数据失败
      // 即使出错也保持现有数据，避免界面完全空白
    }
  }

  const handleFetchStockList = async () => {
    try {
      stockListLoading.value = true
      const data = await stockListStore.fetchStockListPaged(
        listMarket.value,
        stockListPage.value,
        stockListPageSize.value
      )
      stockListItems.value = data.items
      stockListTotal.value = data.total

      // 如果没有数据，显示提示信息
      if (data.total === 0) {
      }
    } catch (error) {
      stockListItems.value = []
      stockListTotal.value = 0

      // 显示用户友好的错误信息
      // 这里可以考虑使用 Element Plus 的消息提示组件
      // 例如: ElMessage.error('获取股票列表失败，请稍后重试')
    } finally {
      stockListLoading.value = false
    }
  }

  const handleStockListPageChange = (page: number) => {
    stockListPage.value = page
    handleFetchStockList()
  }

  const handleStockListSizeChange = (size: number) => {
    stockListPageSize.value = size
    stockListPage.value = 1
    handleFetchStockList()
  }

  const handleListMarketChange = (market: 'SH' | 'SZ') => {
    listMarket.value = market
    stockListPage.value = 1
    handleFetchStockList()
  }

  const handleStockListSearch = async (keyword: string) => {
    stockListKeyword.value = keyword
    stockListPage.value = 1

    // 如果有搜索关键词，执行搜索；否则获取全部列表
    if (keyword.trim()) {
      try {
        stockListLoading.value = true
        // 使用支持搜索的分页API
        const stockListStore = useStockListStore()
        const searchResults = await stockListStore.fetchStockListPaged(
          listMarket.value,
          stockListPage.value,
          stockListPageSize.value,
          keyword.trim()
        )

        stockListItems.value = searchResults.items
        stockListTotal.value = searchResults.total
      } catch (error) {
        stockListItems.value = []
        stockListTotal.value = 0
      } finally {
        stockListLoading.value = false
      }
    } else {
      // 没有搜索关键词，获取完整列表
      handleFetchStockList()
    }
  }

  const handleStockListRefresh = () => {
    // 清除缓存并重新获取数据
    stockListStore.clearAll()
    handleFetchStockList()
  }

  const handleViewStockDetails = (stock: any) => {
    // 设置当前查询的股票
    querySymbol.value = stock.symbol
    queryMarket.value = stock.market
    queryStockName.value = stock.name || '' // 添加这一行来设置股票名称

    // 获取报价数据
    handleQuery(stock.symbol, stock.market)
  }

  // 生命周期
  onMounted(() => {
    window.addEventListener('scroll', handleScroll)
    refreshOverview()
    handleFetchStockList()
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', handleScroll)
    // 取消WebSocket订阅
    marketWsApi.unsubscribeQuote()
  })

  return {
    // 响应式状态
    querySymbol,
    queryMarket,
    queryStockName, // 添加这一行
    currentQuote,
    showMonitor,
    overview,
    stockListLoading,
    stockListItems,
    stockListPage,
    stockListPageSize,
    stockListTotal,
    stockListKeyword,
    showBackTop,
    isIconRotating,
    klineBars,
    klineName,
    listMarket,
    kCategory,

    // 方法
    goBack,
    clearQuery,
    handleQuery,
    fetchKlineData,
    handleIconHover,
    handleIconLeave,
    scrollToTop,
    refreshOverview,
    handleFetchStockList,
    handleStockListPageChange,
    handleStockListSizeChange,
    handleListMarketChange,
    handleStockListSearch,
    handleStockListRefresh,
    handleViewStockDetails
  }
}