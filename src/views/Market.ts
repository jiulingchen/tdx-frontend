import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { 
  TrendCharts, 
  Close,
  CaretTop
} from '@element-plus/icons-vue'
import RealTimeQuoteCard from '../components/RealTimeQuoteCard.vue'
import { useStockListStore } from '../stores/stockListStore'
import { marketApi } from '../api/market'
import type { Quote } from '../api/market'
import type { Bar } from '../api/market'
import type { IndicatorConfig } from '../types/indicator'

// 新增的独立组件
import QuickQuerySection from '../components/Market/QuickQuerySection.vue'
import KlineChartSection from '../components/Market/KlineChartSection.vue'
import PriceMonitorSection from '../components/Market/PriceMonitorSection.vue'
import MarketOverviewSection from '../components/Market/MarketOverviewSection.vue'
import StockListSection from '../components/Market/StockListSection.vue'
import CompanyProfileSection from '../components/Market/CompanyProfileSection.vue'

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
  const stockListPageSize = ref(100)
  const stockListTotal = ref(0)

  // 回到顶部按钮显示状态
  const showBackTop = ref(false)

  // 图标旋转状态
  const isIconRotating = ref(false)

  // 指标配置
  const indicators = ref<IndicatorConfig>({
    ma: { enabled: true, p1: 5, p2: 10, p3: 20, p4: 60 },
    ema: { enabled: false, p: 20 },
    boll: { enabled: false, p: 20, k: 2 },
    macd: { enabled: false, fast: 12, slow: 26, signal: 9 },
    rsi: { enabled: false, p: 14 }
  })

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
      console.error('查询失败:', error)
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
      klineBars.value = data
    } catch (error) {
      console.error('获取K线数据失败:', error)
      klineBars.value = []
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
      console.error('获取市场概览失败:', error)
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
    } catch (error) {
      console.error('获取股票列表失败:', error)
      stockListItems.value = []
      stockListTotal.value = 0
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
    showBackTop,
    isIconRotating,
    indicators,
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
    handleListMarketChange
  }
}