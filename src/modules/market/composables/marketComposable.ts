import {onBeforeUnmount, onMounted, ref} from 'vue'
import {useRouter} from 'vue-router'
import type {Schemas} from '../../../types/generated/api-types'
import {marketApi} from '../marketApi'
import {useStockListStore} from '../stockListStore'
import {useBarStore} from '../barStore'

// 使用API类型
type Quote = Schemas.Quote
type Bar = Schemas.Bar

// 新增的独立组件

export const useMarket = () => {
  const router = useRouter()
  const stockListStore = useStockListStore()

  // 响应式状态
  const querySymbol = ref('')
  const queryMarket = ref<'SH' | 'SZ'>('SH')
  const queryStockName = ref('') // 添加这一行来存储股票名称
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
  const listMarket = ref<'SH'|'SZ'>('SH')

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
      const response = await marketApi.getQuote(symbol, market)
      currentQuote.value = response.data

      // 设置股票名称（如果当前没有名称，则从返回的数据中获取）
      if (!queryStockName.value && response.data && response.data.name) {
        queryStockName.value = response.data.name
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
      // 修复：直接使用返回的bars数据
      const data = response.bars || []
      // 检查数据是否有效
      if (data && Array.isArray(data) && data.length > 0) {
        klineBars.value = data
        // 成功获取K线数据
      } else {
        // 如果没有数据，设置为空数组并记录日志
        klineBars.value = []
        // 未获取到K线数据
      }
    } catch (error) {
      klineBars.value = []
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