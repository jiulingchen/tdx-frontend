import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useEtfMarket } from './composables/useEtfMarket'
import { useEtfRealtimeKline } from './composables/useEtfRealtimeKline'
import { useEtfQuoteWs } from './composables/useEtfQuoteWs'
import { fetchEtfQuote } from '@/components/Common/RealTimeQuote/adapters/etfAdapter'
import { EtfDataSimulator, type EtfItem } from '@/utils/etfDataSimulator'
import type { Schemas } from '@/types/generated/api-types'

export function useEtf() {
  // 使用ETF市场composable
  const {
    klineBars,
    klineName,
    loading: marketLoading,
    error: marketError,
    fetchKlineData,
    clearQuery: clearMarketQuery
  } = useEtfMarket()

  // 使用ETF实时K线composable
  const {
    bars: realtimeBars,
    name: wsName,
    loading: wsLoading,
    error: wsError,
    wsConnected,
    subscribe: subscribeKline,
    unsubscribe: unsubscribeKline,
    updateParams: updateKlineParams,
    setEnabled: setKlineEnabled
  } = useEtfRealtimeKline({
    enabled: false // 默认不启用，等待用户查询
  })

  // 使用ETF报价WebSocket
  const {
    quoteData,
    loading: quoteLoading,
    error: quoteError,
    wsConnected: quoteWsConnected,
    connect: connectQuote,
    disconnect: disconnectQuote
  } = useEtfQuoteWs({
    symbol: '',
    market: 'SH',
    enabled: false
  })

  // 响应式状态
  const querySymbol = ref('')
  const queryMarket = ref<'SH' | 'SZ'>('SH')
  const currentQuote = ref<Schemas['Quote'] & { name?: string } | null>(null)
  const kCategory = ref('day')
  const showBackTop = ref(false)
  const isIconRotating = ref(false)

  // ETF列表相关状态
  const etfListLoading = ref(false)
  const etfListItems = ref<any[]>([])
  const etfListPage = ref(1)
  const etfListPageSize = ref(20)
  const etfListTotal = ref(0)
  const listMarket = ref<'SH' | 'SZ'>('SH')

  // 市场概览状态
  const overview = ref({
    totalEtfs: 0,
    avgChangePercent: 0,
    totalVolume: 0,
    risingCount: 0,
    shCount: 0,
    szCount: 0,
    shPercentage: 0,
    szPercentage: 0,
    topCategories: [] as Array<{ name: string; count: number }>
  })

  // 计算属性
  const adaptedQuote = computed(() => {
    if (!currentQuote.value) return null
    return {
      ...currentQuote.value,
      name: currentQuote.value.name || wsName.value || klineName.value
    }
  })

  const isLoading = computed(() => {
    return marketLoading.value || wsLoading.value || quoteLoading.value
  })

  const hasError = computed(() => {
    return marketError.value || wsError.value || quoteError.value
  })

  // 方法
  const goBack = () => {
    window.history.back()
  }

  const handleQuery = async (symbol: string, market?: 'SH' | 'SZ') => {
    if (!symbol.trim()) {
      ElMessage.warning('请输入ETF代码')
      return
    }

    querySymbol.value = symbol.trim()
    if (market) {
      queryMarket.value = market
    }

    try {
      // 获取ETF报价
      const quote = await fetchEtfQuote(symbol, market || queryMarket.value)
      currentQuote.value = quote

      // 启用实时K线
      setKlineEnabled(true)
      updateKlineParams(symbol, market || queryMarket.value, kCategory.value)

      // 连接报价WebSocket
      connectQuote()

      ElMessage.success(`成功查询ETF: ${symbol}`)
    } catch (error) {
      console.error('查询ETF失败:', error)
      ElMessage.error('查询失败，请重试')
    }
  }

  const clearQuery = () => {
    querySymbol.value = ''
    currentQuote.value = null
    clearMarketQuery()
    setKlineEnabled(false)
    disconnectQuote()
  }

  const fetchKlineDataHandler = async (symbol: string, category: string, market?: 'SH' | 'SZ') => {
    if (!symbol || !market) return

    try {
      await fetchKlineData(symbol, market, category)
      kCategory.value = category
    } catch (error) {
      console.error('获取K线数据失败:', error)
    }
  }

  const handleIconHover = () => {
    isIconRotating.value = true
  }

  const handleIconLeave = () => {
    isIconRotating.value = false
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ETF列表相关方法
  const handleFetchEtfList = async (market: 'SH' | 'SZ' = listMarket.value, page: number = etfListPage.value, size: number = etfListPageSize.value) => {
    etfListLoading.value = true
    try {
      // 使用模拟数据
      const allEtfs = EtfDataSimulator.generateEtfData(100)
      const filteredEtfs = EtfDataSimulator.filterByMarket(allEtfs, market)
      
      // 分页处理
      const startIndex = (page - 1) * size
      const endIndex = startIndex + size
      const paginatedEtfs = filteredEtfs.slice(startIndex, endIndex)
      
      etfListItems.value = paginatedEtfs
      etfListTotal.value = filteredEtfs.length
      etfListPage.value = page
      etfListPageSize.value = size
      
      // 如果API可用，尝试获取真实数据
      try {
        const response = await fetch(`/api/etf/list-paged?market=${market}&page=${page}&size=${size}`)
        if (response.ok) {
          const data = await response.json()
          if (data.items && data.items.length > 0) {
            etfListItems.value = data.items.map((item: any) => ({
              symbol: item.symbol,
              name: item.name || '',
              market: item.market,
              lastPrice: parseFloat(item.lastPrice || 0),
              changePercent: parseFloat(item.changePercent || 0),
              volume: parseInt(item.volume || 0),
              amount: parseFloat(item.amount || 0),
              category: item.category || '其他',
              open: parseFloat(item.open || 0),
              high: parseFloat(item.high || 0),
              low: parseFloat(item.low || 0),
              preClose: parseFloat(item.preClose || 0)
            }))
            etfListTotal.value = data.count || 0
          }
        }
      } catch (apiError) {
        // API不可用时使用模拟数据
        console.warn('API不可用，使用模拟数据:', apiError)
      }
    } catch (error) {
      console.error('获取ETF列表失败:', error)
      ElMessage.error('获取ETF列表失败')
    } finally {
      etfListLoading.value = false
    }
  }

  const handleEtfListPageChange = (page: number) => {
    etfListPage.value = page
    handleFetchEtfList(listMarket.value, page, etfListPageSize.value)
  }

  const handleEtfListSizeChange = (size: number) => {
    etfListPageSize.value = size
    etfListPage.value = 1
    handleFetchEtfList(listMarket.value, 1, size)
  }

  const handleListMarketChange = (market: 'SH' | 'SZ') => {
    listMarket.value = market
    etfListPage.value = 1
    handleFetchEtfList(market, 1, etfListPageSize.value)
  }

  const handleEtfListSearch = async (query: string) => {
    etfListLoading.value = true
    try {
      const response = await fetch(`/api/etf/list-paged?market=${listMarket.value}&page=1&size=${etfListPageSize.value}&query=${encodeURIComponent(query)}`)
      const data = await response.json()
      
      etfListItems.value = data.items || []
      etfListTotal.value = data.count || 0
      etfListPage.value = 1
    } catch (error) {
      console.error('搜索ETF失败:', error)
      ElMessage.error('搜索失败')
    } finally {
      etfListLoading.value = false
    }
  }

  const handleEtfListRefresh = () => {
    handleFetchEtfList(listMarket.value, etfListPage.value, etfListPageSize.value)
  }

  const handleViewEtfDetails = (etf: any) => {
    handleQuery(etf.symbol, etf.market)
  }

  // 市场概览相关方法
  const refreshOverview = async () => {
    try {
      const [shResponse, szResponse] = await Promise.all([
        fetch('/api/etf/list?market=SH'),
        fetch('/api/etf/list?market=SZ')
      ])
      
      const shData = await shResponse.json()
      const szData = await szResponse.json()
      
      // 计算市场概览数据
      const shCount = shData.count || 0
      const szCount = szData.count || 0
      const totalEtfs = shCount + szCount
      
      // 模拟一些统计数据
      const avgChangePercent = Math.random() * 4 - 2 // -2% 到 2%
      const totalVolume = Math.floor(Math.random() * 1000000000) + 100000000
      const risingCount = Math.floor(totalEtfs * (0.3 + Math.random() * 0.4)) // 30%-70% 上涨
      
      // 计算百分比
      const shPercentage = totalEtfs > 0 ? (shCount / totalEtfs) * 100 : 0
      const szPercentage = totalEtfs > 0 ? (szCount / totalEtfs) * 100 : 0
      
      // 模拟热门分类
      const topCategories = [
        { name: '指数ETF', count: Math.floor(totalEtfs * 0.4) },
        { name: '行业ETF', count: Math.floor(totalEtfs * 0.3) },
        { name: '主题ETF', count: Math.floor(totalEtfs * 0.2) },
        { name: '债券ETF', count: Math.floor(totalEtfs * 0.1) }
      ].filter(cat => cat.count > 0)
      
      overview.value = {
        totalEtfs,
        avgChangePercent: parseFloat(avgChangePercent.toFixed(2)),
        totalVolume,
        risingCount,
        shCount,
        szCount,
        shPercentage: parseFloat(shPercentage.toFixed(1)),
        szPercentage: parseFloat(szPercentage.toFixed(1)),
        topCategories
      }
    } catch (error) {
      console.error('获取市场概览失败:', error)
    }
  }

  // 滚动监听
  const handleScroll = () => {
    showBackTop.value = window.scrollY > 300
  }

  // 组件挂载时初始化
  onMounted(() => {
    handleFetchEtfList()
    refreshOverview()
    window.addEventListener('scroll', handleScroll)
  })

  // 组件卸载时清理
  onBeforeUnmount(() => {
    setKlineEnabled(false)
    disconnectQuote()
    window.removeEventListener('scroll', handleScroll)
  })

  return {
    // 响应式状态
    querySymbol,
    queryMarket,
    currentQuote,
    kCategory,
    klineBars,
    klineName,
    showBackTop,
    isIconRotating,
    listMarket,
    etfListLoading,
    etfListItems,
    etfListPage,
    etfListPageSize,
    etfListTotal,
    overview,
    
    // 计算属性
    adaptedQuote,
    isLoading,
    hasError,
    wsConnected,
    quoteWsConnected,
    
    // 方法
    goBack,
    handleQuery,
    clearQuery,
    fetchKlineData: fetchKlineDataHandler,
    handleIconHover,
    handleIconLeave,
    scrollToTop,
    handleFetchEtfList,
    handleEtfListPageChange,
    handleEtfListSizeChange,
    handleListMarketChange,
    handleEtfListSearch,
    handleEtfListRefresh,
    handleViewEtfDetails,
    refreshOverview
  }
}
