import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { CbApiService } from './cbApiService'
import type { 
  ConvertibleBondQuote, 
  ConvertibleBondListItem
} from './types/cbTypes'

// 可转债数据服务组合式函数
export function useConvertibleBond() {
  // 路由相关
  const router = useRouter()
  
  // 查询相关状态
  const querySymbol = ref('')
  const queryMarket = ref<'SH' | 'SZ'>('SH')
  const currentQuote = ref<ConvertibleBondQuote | null>(null)
  
  // 列表相关状态
  const cbListLoading = ref(false)
  const cbListItems = ref<ConvertibleBondListItem[]>([])
  const cbListPage = ref(1)
  const cbListPageSize = ref(20)
  const cbListTotal = ref(0)
  const listMarket = ref<'SH' | 'SZ' | 'ALL'>('SH')
  
  // UI相关状态
  const showBackTop = ref(false)
  const isIconRotating = ref(false)
  const showMonitor = ref(false)
  
  // K线图相关状态
  const kCategory = ref('daily')
  
  // 市场概览状态
  const overview = ref<any>({})
  
  // 滚动处理
  const handleScroll = () => {
    showBackTop.value = window.scrollY > 300
  }
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  
  // 图标动画
  const handleIconHover = () => {
    isIconRotating.value = true
  }
  
  const handleIconLeave = () => {
    isIconRotating.value = false
  }
  
  // 页面导航
  const goBack = () => {
    router.back()
  }
  
  // 查询处理
  const clearQuery = () => {
    querySymbol.value = ''
    currentQuote.value = null
  }
  
  const handleQuery = async () => {
    // 确保querySymbol.value是字符串且不为空
    const symbol = typeof querySymbol.value === 'string' ? querySymbol.value.trim() : '';
    if (!symbol) return
    
    try {
      const response = await CbApiService.quote.getQuote({
        symbol: symbol,
        market: queryMarket.value
      })
      
      if (response.success && response.data) {
        currentQuote.value = response.data
      }
    } catch (error) {
      console.error('查询可转债行情失败:', error)
    }
  }
  
  // K线图数据获取
  const fetchKlineData = async () => {
    if (!currentQuote.value) return
    
    try {
      // 这里应该调用实际的K线图API，暂时用模拟数据

    } catch (error) {
      console.error('获取K线图数据失败:', error)
    }
  }
  
  // 市场概览数据获取
  const refreshOverview = async () => {
    try {
      const response = await CbApiService.getMarketOverview()
      if (response.success && response.data) {
        overview.value = response.data
      }
    } catch (error) {
      console.error('获取市场概览失败:', error)
      // 使用模拟数据作为后备方案
      overview.value = {
        totalCount: 0,
        marketDistribution: [],
        avgConversionPremium: 0,
        avgBondYield: 0,
        topGainers: [],
        topLosers: []
      }
    }
  }
  
  // 列表处理
  let fetchController: AbortController | null = null;
  
  const handleFetchCbList = async () => {
    try {
      cbListLoading.value = true
      
      // 取消之前的请求
      if (fetchController) {
        fetchController.abort();
      }
      
      // 创建新的控制器
      fetchController = new AbortController();
      
      // 构造请求参数
      const requestParams: any = {
        page: cbListPage.value,
        pageSize: cbListPageSize.value
      };

      // 只有当市场不是'ALL'时才传递市场参数
      // 修复：API要求必须传递market参数，当为'ALL'时默认使用'SZ'
      if (listMarket.value === 'ALL') {
        requestParams.market = 'SZ';
      } else {
        requestParams.market = listMarket.value;
      }

      const response = await CbApiService.list.getCbList(requestParams)
      
      if (response.success && response.data) {
        cbListItems.value = response.data.items
        cbListTotal.value = response.data.total
      }
    } catch (error: any) {
      // 忽略取消的请求错误
      if (error.name !== 'CanceledError' && error.code !== 'ERR_CANCELED') {
        console.error('获取可转债列表失败:', error)
      }
    } finally {
      cbListLoading.value = false
    }
  }
  
  const handleCbListPageChange = (page: number) => {
    cbListPage.value = page
    handleFetchCbList()
  }
  
  const handleCbListSizeChange = (size: number) => {
    cbListPageSize.value = size
    cbListPage.value = 1
    handleFetchCbList()
  }
  
  const handleListMarketChange = (market: 'SH' | 'SZ' | 'ALL') => {
    listMarket.value = market
    cbListPage.value = 1
    handleFetchCbList()
  }
  
  const handleCbListSearch = async (keyword: string) => {
    if (!keyword) {
      // 如果搜索关键词为空，重新获取列表
      handleFetchCbList()
      return
    }
    
    try {
      cbListLoading.value = true
      const response = await CbApiService.list.searchCb({
        keyword,
        limit: cbListPageSize.value
      })
      
      if (response.success && response.data) {
        cbListItems.value = response.data
        cbListTotal.value = response.data.length
      }
    } catch (error) {
      console.error('搜索可转债失败:', error)
    } finally {
      cbListLoading.value = false
    }
  }
  
  const handleCbListRefresh = () => {
    handleFetchCbList()
  }
  
  const handleViewCbDetails = (item: ConvertibleBondListItem) => {
    querySymbol.value = item.symbol
    // ConvertibleBondListItem has market property
    queryMarket.value = item.market
    // 这里可以跳转到详情页或者在当前页展示详情
    handleQuery()
  }
  
  // 组件挂载时的初始化
  onMounted(() => {
    window.addEventListener('scroll', handleScroll)
    handleFetchCbList()
    refreshOverview()
  })
  
  // 组件卸载时的清理
  onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
    // 取消正在进行的请求
    if (fetchController) {
      fetchController.abort();
    }
  })
  
  // 返回所有需要的响应式状态和方法
  return {
    // 响应式状态
    querySymbol,
    queryMarket,
    currentQuote,
    cbListLoading,
    cbListItems,
    cbListPage,
    cbListPageSize,
    cbListTotal,
    showBackTop,
    isIconRotating,
    listMarket,
    showMonitor,
    kCategory,
    overview,
    
    // 方法
    goBack,
    clearQuery,
    handleQuery,
    fetchKlineData,
    refreshOverview,
    handleIconHover,
    handleIconLeave,
    scrollToTop,
    handleFetchCbList,
    handleCbListPageChange,
    handleCbListSizeChange,
    handleListMarketChange,
    handleCbListSearch,
    handleCbListRefresh,
    handleViewCbDetails
  }
}