import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { serviceRegistry, SERVICE_KEYS, type ICbApiService } from '@/core'
import type { 
  ConvertibleBondQuote, 
  ConvertibleBondListItem,
  CbPaginationParams
} from './types/cbTypes'
import type { Schemas } from '@/types/generated/api-types'

// 可转债数据服务组合式函数
export function useConvertibleBond() {
  // 路由相关
  const router = useRouter()
  
  // 查询相关状态
  const querySymbol = ref('')
  const currentQuote = ref<ConvertibleBondQuote | null>(null)
  
  // 列表相关状态
  const cbListLoading = ref(false)
  const cbListItems = ref<ConvertibleBondListItem[]>([])
  const cbListPage = ref(1)
  const cbListPageSize = ref(10)
  const cbListTotal = ref(0)
  const listMarket = ref<'SH' | 'SZ'>('SH')
  
  // UI相关状态
  const showBackTop = ref(false)
  const isIconRotating = ref(false)
  const showMonitor = ref(false)
  
  // K线图相关状态
  const kCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>('day')
  const klineBars = ref<Schemas.Bar[]>([])
  const klineLoading = ref(false)
  let klineController: AbortController | null = null

  // 查询loading状态
  const isLoading = ref(false)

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
  
  // 添加重试逻辑的查询处理函数
  const handleQueryWithRetry = async (maxRetries = 3) => {
    // 确保querySymbol.value是字符串且不为空
    const symbol = typeof querySymbol.value === 'string' ? querySymbol.value.trim() : '';
    
    if (!symbol) {
      return;
    }
    
    try {
      isLoading.value = true
      
      // 根据可转债代码前缀自动推断市场参数
      const correctMarket = getMarketFromSymbol(symbol)
      
      let lastError: any = null;
      
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // 创建AbortController用于取消请求
        const controller = new AbortController()
        
        // 通过依赖注入获取CB API服务，避免直接依赖
        const cbApiService = serviceRegistry.get<ICbApiService>(SERVICE_KEYS.CB_API)
        if (!cbApiService) {
          throw new Error('CB API服务未注册')
        }
        const response = await cbApiService.quote.getQuote({
          symbol: symbol,
          market: correctMarket
        }, controller.signal) // 传递AbortSignal参数
        
        // 检查响应结构
        if (response && typeof response === 'object') {
          // 情况1: 标准的CbApiResponse格式 (有success和data属性)
          if ('success' in response) {
            if (response.success && response.data) {
              // 将API返回的数据转换为前端需要的格式
              const apiData = response.data as any;
              
              // 安全地解析数值字段
              const lastPrice = parseFloat(String(apiData.lastPrice || apiData.last || 0)) || 0;
              const prevClose = parseFloat(String(apiData.prevClose || apiData.pre_close || 0)) || 0;
              const open = parseFloat(String(apiData.open || 0)) || 0;
              const high = parseFloat(String(apiData.high || 0)) || 0;
              const low = parseFloat(String(apiData.low || 0)) || 0;
              const volume = parseInt(String(apiData.volume || 0)) || 0;
              const turnover = parseFloat(String(apiData.turnover || apiData.amount || 0)) || 0;
              
              // 计算涨跌额和涨跌幅
              let change = 0;
              let changePercent = 0;
              
              if (prevClose !== 0) {
                change = lastPrice - prevClose;
                changePercent = (change / prevClose) * 100;
              }
              
              const quoteData: ConvertibleBondQuote = {
                symbol: apiData.symbol || symbol,
                name: apiData.name || '',
                market: apiData.market || correctMarket,
                lastPrice: lastPrice,
                change: change,
                changePercent: changePercent,
                volume: volume,
                turnover: turnover,
                open: open,
                high: high,
                low: low,
                prevClose: prevClose,
                conversionPremium: apiData.conversionPremium || 0,
                bondYield: apiData.bondYield || 0,
                impliedVolatility: apiData.impliedVolatility || 0,
                underlyingPrice: apiData.underlyingPrice || 0,
                underlyingChange: apiData.underlyingChange || 0,
                underlyingChangePercent: apiData.underlyingChangePercent || 0,
                updateTime: apiData.updateTime || apiData.timestamp || new Date().toISOString()
              };
              
              currentQuote.value = quoteData;
              
              // 获取K线图数据，使用自动推断的市场参数
              fetchKlineData(symbol, kCategory.value);
              
              return; // 成功获取数据，退出重试循环
            }
          } 
          // 情况2: 直接返回数据对象格式 (没有success属性，但有symbol等数据属性)
          else if ('symbol' in response && 'name' in response) {
            // 直接返回了数据对象，而不是包装在data属性中
            const apiData = response as any;
            
            // 安全地解析数值字段
            const lastPrice = parseFloat(String(apiData.lastPrice || apiData.last || 0)) || 0;
            const prevClose = parseFloat(String(apiData.prevClose || apiData.pre_close || 0)) || 0;
            const open = parseFloat(String(apiData.open || 0)) || 0;
            const high = parseFloat(String(apiData.high || 0)) || 0;
            const low = parseFloat(String(apiData.low || 0)) || 0;
            const volume = parseInt(String(apiData.volume || 0)) || 0;
            const turnover = parseFloat(String(apiData.turnover || apiData.amount || 0)) || 0;
            
            // 计算涨跌额和涨跌幅
            let change = 0;
            let changePercent = 0;
            
            if (prevClose !== 0) {
              change = lastPrice - prevClose;
              changePercent = (change / prevClose) * 100;
            }
            
            const quoteData: ConvertibleBondQuote = {
              symbol: apiData.symbol || symbol,
              name: apiData.name || '',
              market: apiData.market || correctMarket,
              lastPrice: lastPrice,
              change: change,
              changePercent: changePercent,
              volume: volume,
              turnover: turnover,
              open: open,
              high: high,
              low: low,
              prevClose: prevClose,
              conversionPremium: apiData.conversionPremium || 0,
              bondYield: apiData.bondYield || 0,
              impliedVolatility: apiData.impliedVolatility || 0,
              underlyingPrice: apiData.underlyingPrice || 0,
              underlyingChange: apiData.underlyingChange || 0,
              underlyingChangePercent: apiData.underlyingChangePercent || 0,
              updateTime: apiData.updateTime || apiData.timestamp || new Date().toISOString()
            };
            
            currentQuote.value = quoteData;
            
            // 获取K线图数据，使用自动推断的市场参数
            fetchKlineData(symbol, kCategory.value);
            
            return; // 成功获取数据，退出重试循环
          }
        }
      } catch (error: any) {
        // 忽略请求取消错误，这是正常现象
        if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
          return;
        }
        lastError = error;
        
        // 如果不是最后一次尝试，等待一段时间再重试
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
      }
      
      // 所有重试都失败了，输出错误信息
      if (lastError) {
        console.error('❌ [可转债查询] 查询失败:', lastError)
      }
    } finally {
      isLoading.value = false
    }
  }
  
  // 为handleQuery创建一个适配器函数，使其可以接受正确的参数
  const handleQuery = (symbol?: string, maxRetries: number = 3) => {
    // 如果传入了symbol参数，则更新querySymbol
    if (symbol) {
      querySymbol.value = symbol;
    }
    
    // 调用带重试机制的查询函数
    return handleQueryWithRetry(maxRetries);
  }
  
  // 处理K线图周期变化
  const handleKCategoryChange = (category: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month') => {
    kCategory.value = category
    if (currentQuote.value) {
      // 根据可转债代码前缀自动推断市场参数
      const market = getMarketFromSymbol(currentQuote.value.symbol)
      fetchKlineData(currentQuote.value.symbol, category, market)
    }
  }
  
  // 获取K线图数据
  const fetchKlineData = async (
    symbol: string, 
    category: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month' = 'day',
    market?: 'SH' | 'SZ'
  ) => {
    // 如果没有指定市场，则根据代码推断
    const actualMarket = market || getMarketFromSymbol(symbol)
    
    try {
      // 取消之前的请求
      if (klineController) {
        klineController.abort()
      }
      
      // 创建新的控制器
      klineController = new AbortController()
      
      klineLoading.value = true
      // 通过依赖注入获取CB API服务，避免直接依赖
      const cbApiService = serviceRegistry.get<ICbApiService>(SERVICE_KEYS.CB_API)
      if (!cbApiService) {
        throw new Error('CB API服务未注册')
      }
      const response = await cbApiService.data.getCbBars(symbol, actualMarket, category, 200, 'none', klineController.signal)
      
      if (response.success && response.data) {
        klineBars.value = response.data.map((item: any) => ({
          symbol: symbol,
          market: actualMarket,
          category: category,
          time: item.time || item.timestamp || '',
          open: item.open !== undefined ? parseFloat(item.open) : 0,
          high: item.high !== undefined ? parseFloat(item.high) : 0,
          low: item.low !== undefined ? parseFloat(item.low) : 0,
          close: item.close !== undefined ? parseFloat(item.close) : 0,
          volume: item.volume !== undefined ? parseInt(item.volume) : 0,
          amount: item.amount !== undefined ? parseFloat(item.amount) : 0
        })).filter((item: any) => 
          item.open !== undefined && 
          item.high !== undefined && 
          item.low !== undefined && 
          item.close !== undefined &&
          !isNaN(item.open) &&
          !isNaN(item.high) &&
          !isNaN(item.low) &&
          !isNaN(item.close)
        )
      }
    } catch (error: any) {
      // 忽略请求取消错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        return
      }
      
      // ❌ [K线图] 获取数据失败
      klineBars.value = []
    } finally {
      klineLoading.value = false
    }
  }
  
  // 根据代码前缀获取市场
  const getMarketFromSymbol = (symbol: string): 'SH' | 'SZ' => {
    if (!symbol) return 'SH'
    
    // 沪市可转债代码以11开头
    if (symbol.startsWith('11')) {
      return 'SH'
    }
    
    // 深市可转债代码以12开头
    if (symbol.startsWith('12')) {
      return 'SZ'
    }
    
    // 默认返回沪市
    return 'SH'
  }
  
  // 获取可转债列表
  const handleFetchCbList = async (retryCount = 0) => {
    if (cbListLoading.value) return
    
    // 创建AbortController用于取消请求
    const controller = new AbortController()
    
    try {
      cbListLoading.value = true
      
      // 通过依赖注入获取CB API服务，避免直接依赖
      const cbApiService = serviceRegistry.get<ICbApiService>(SERVICE_KEYS.CB_API)
      if (!cbApiService) {
        throw new Error('CB API服务未注册')
      }
      
      // 构造分页参数
      const params: CbPaginationParams & { market?: 'SH' | 'SZ' } = {
        page: cbListPage.value,
        size: cbListPageSize.value,
        market: listMarket.value
      };
      
      const response = await cbApiService.list.listPaged(params, controller.signal) // 传递AbortSignal参数
      
      // [useConvertibleBond] API响应
      // 修复判断逻辑，兼容后端返回items或data两种字段
      if (response && response.success !== false && response.data) {
        const payload: any = response.data
        cbListItems.value = Array.isArray(payload.items)
          ? payload.items
          : Array.isArray(payload.data)
            ? payload.data
            : []
        cbListTotal.value = payload.count !== undefined
          ? payload.count
          : (payload.total !== undefined ? payload.total : 0)
      } else {
        // 如果没有数据，设置为空数组
        cbListItems.value = []
        cbListTotal.value = 0
        // [useConvertibleBond] 设置total值为0
      }
    } catch (error: any) {
      // 忽略请求取消错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        return
      }
      
      // ❌ [可转债列表] 获取数据失败
      cbListItems.value = []
      cbListTotal.value = 0
      
      // 重试机制
      if (retryCount < 3) {
        setTimeout(() => {
          handleFetchCbList(retryCount + 1)
        }, 1000 * (retryCount + 1))
      }
    } finally {
      cbListLoading.value = false
    }
  }
  
  // 处理页码变化
  const handleCbListPageChange = (page: number) => {
    cbListPage.value = page
    handleFetchCbList()
  }
  
  // 处理页面大小变化
  const handleCbListSizeChange = (size: number) => {
    cbListPageSize.value = size
    cbListPage.value = 1 // 重置到第一页
    handleFetchCbList()
  }
  
  // 处理市场变化
  const handleListMarketChange = (market: 'SH' | 'SZ') => {
    listMarket.value = market
    cbListPage.value = 1 // 重置到第一页
    handleFetchCbList()
  }
  
  // 处理搜索
  const handleCbListSearch = async (keyword: string, retryCount = 0) => {
    if (cbListLoading.value) return
    
    // 创建AbortController用于取消请求
    const controller = new AbortController()
    
    try {
      cbListLoading.value = true
      
      // 通过依赖注入获取CB API服务，避免直接依赖
      const cbApiService = serviceRegistry.get<ICbApiService>(SERVICE_KEYS.CB_API)
      if (!cbApiService) {
        throw new Error('CB API服务未注册')
      }
      
      // 构造分页搜索参数
      const params: CbPaginationParams & { keyword: string } = {
        page: cbListPage.value,
        size: cbListPageSize.value,
        keyword: keyword
      };
      
      const response = await cbApiService.list.searchPaged(params, controller.signal) // 传递AbortSignal参数
      
      if (response.success && response.data) {
        const payload: any = response.data
        cbListItems.value = Array.isArray(payload.items)
          ? payload.items
          : Array.isArray(payload.data)
            ? payload.data
            : []
        cbListTotal.value = payload.count !== undefined
          ? payload.count
          : (payload.total !== undefined ? payload.total : 0)
      } else {
        cbListItems.value = []
        cbListTotal.value = 0
      }
    } catch (error: any) {
      // 忽略请求取消错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        return
      }
      
      // ❌ [可转债搜索] 搜索失败
      cbListItems.value = []
      cbListTotal.value = 0
      
      // 重试机制
      if (retryCount < 3) {
        setTimeout(() => {
          handleCbListSearch(keyword, retryCount + 1)
        }, 1000 * (retryCount + 1))
      }
    } finally {
      cbListLoading.value = false
    }
  }
  
  // 刷新可转债列表
  const handleCbListRefresh = () => {
    cbListPage.value = 1
    handleFetchCbList()
  }
  
  // 查看可转债详情
  const handleViewCbDetails = (item: any) => {
    // 确保item具有symbol属性
    if (item && typeof item.symbol === 'string') {
      querySymbol.value = item.symbol
      handleQuery(item.symbol)
    } else {
      // Invalid item passed to handleViewCbDetails
    }
  }
  
  // 获取市场概览数据
  const fetchMarketOverview = async () => {
    // 创建AbortController用于取消请求
    const controller = new AbortController()
    
    try {
      // 通过依赖注入获取CB API服务，避免直接依赖
      const cbApiService = serviceRegistry.get<ICbApiService>(SERVICE_KEYS.CB_API)
      if (!cbApiService) {
        throw new Error('CB API服务未注册')
      }
      const response = await cbApiService.market.getMarketOverview(controller.signal)
      
      // 注意：与其它API不同，getMarketOverview直接返回数据对象，而不是{success: boolean, data: any}格式
      overview.value = response
    } catch (error: any) {
      // 忽略请求取消错误
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        return
      }
      
      // ❌ [可转债市场概览] 获取数据失败
    }
  }
  
  // 组件销毁时清理
  onUnmounted(() => {
    // 取消可能正在进行的K线图请求
    if (klineController) {
      klineController.abort()
    }
    
    // 移除滚动事件监听器
    window.removeEventListener('scroll', handleScroll)
  })
  
  // 组件挂载时初始化
  onMounted(() => {
    // 添加滚动事件监听器
    window.addEventListener('scroll', handleScroll)
    
    // 初始化数据
    fetchMarketOverview()
    handleFetchCbList()
  })
  
  // 返回所有需要的属性和方法
  return {
    // 响应式状态
    querySymbol,
    currentQuote,
    cbListLoading,
    cbListItems,
    cbListPage,
    cbListPageSize,
    cbListTotal,
    listMarket,
    showBackTop,
    isLoading,
    isIconRotating,
    showMonitor,
    kCategory,
    klineBars,
    klineLoading,
    overview,
    
    // 方法
    goBack,
    clearQuery,
    handleQuery,
    handleKCategoryChange,
    fetchKlineData,
    handleIconHover,
    handleIconLeave,
    scrollToTop,
    handleFetchCbList,
    handleCbListPageChange,
    handleCbListSizeChange,
    handleListMarketChange,
    handleCbListSearch,
    handleCbListRefresh,
    handleViewCbDetails,
    fetchMarketOverview
  }
}