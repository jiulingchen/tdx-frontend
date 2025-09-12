import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { 
  TrendCharts, 
  Close,
  CaretTop,
  Search,
  Refresh
} from '@element-plus/icons-vue'
import RealTimeQuoteCard from '../../../components/RealTimeQuoteCard.vue'
import { useStockListStore } from '../index'
import { marketApi } from '../index'
import type { Quote } from '../index'
import type { Bar } from '../index'

// 新增的独立组件
import QuickQuerySection from '../../../components/Market/QuickQuerySection.vue'
import KlineChartSection from '../../../components/Market/KlineChartSection.vue'
import PriceMonitorSection from '../../../components/Market/PriceMonitorSection.vue'
import MarketOverviewSection from '../../../components/Market/MarketOverviewSection.vue'
import StockListSection from '../../../components/Market/StockListSection.vue'
import CompanyProfileSection from '../../../components/Market/CompanyProfileSection.vue'

export const useMarket = () => {
  const router = useRouter()
  const stockListStore = useStockListStore()

  // 响应式状态
  const querySymbol = ref('')
  const queryMarket = ref<'SH' | 'SZ'>('SZ')
  const currentQuote = ref<Quote | null>(null)
  const showMonitor = ref(false)
  const overview = ref({
    szCount: 0,
    shCount: 0,
    totalVolume: 0,
    totalAmount: 0
  })

  // 股票列表状态
  const stockListLoading = ref(false)
  const stockListItems = ref<any[]>([])
  const stockListPage = ref(1)
  const stockListPageSize = ref(10)
  const stockListTotal = ref(0)
  const stockListKeyword = ref('')

  // 回到顶部按钮显示状态
  const showBackTop = ref(false)

  // 图标旋转状态
  const isIconRotating = ref(false)

  // K线数据
  const klineBars = ref<Bar[]>([])

  // /api/market/list 显示状态
  const listMarket = ref<'SH'|'SZ'>('SZ')

  // K线参数
  const kCategory = ref<'1m'|'5m'|'15m'|'30m'|'60m'|'day'|'week'|'month'>('day')

  // 方法
  const goBack = () => {
    router.go(-1)
  }

  const clearQuery = () => {
    querySymbol.value = ''
    currentQuote.value = null
  }

  const handleQuery = async (symbol: string, market: 'SH' | 'SZ') => {
    try {
      // 更新查询符号和市场
      querySymbol.value = symbol
      queryMarket.value = market
      
      // 获取报价数据
      const quote = await marketApi.getQuote(symbol, market)
      currentQuote.value = quote
      
      // 获取K线数据
      await fetchKlineData(symbol, market, kCategory.value, 'none')
    } catch (error) {
      // console.error('查询失败:', error)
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
      const data = await marketApi.getBars(symbol, market as 'SH' | 'SZ', category, 200, adjust as 'none'|'qfq'|'hfq')
      // 检查数据是否有效
      if (data && Array.isArray(data) && data.length > 0) {
        klineBars.value = data
      } else {
        // 如果没有数据，设置为空数组并记录日志
        klineBars.value = []
        console.warn(`获取到的K线数据为空: symbol=${symbol}, market=${market}, category=${category}`)
      }
    } catch (error) {
      // console.error('获取K线数据失败:', error)
      klineBars.value = []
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
    } catch (error) {
      // console.error('获取市场概览失败:', error)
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
      stockListItems.value = data.data
      stockListTotal.value = data.total
      
      // 如果没有数据，显示提示信息
      if (data.total === 0) {
        console.warn(`未找到${listMarket.value === 'SH' ? '沪市' : '深市'}的股票数据`)
      }
    } catch (error) {
      // console.error('获取股票列表失败:', error)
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
        const searchResults = await marketApi.getStockListPaged(
          listMarket.value, 
          stockListPage.value, 
          stockListPageSize.value, 
          keyword.trim()
        )
        
        stockListItems.value = searchResults.data
        stockListTotal.value = searchResults.total
      } catch (error) {
        // console.error('搜索股票列表失败:', error)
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
  })

  return {
    // 响应式状态
    querySymbol,
    queryMarket,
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