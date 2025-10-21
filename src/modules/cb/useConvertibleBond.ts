import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { CbApiService } from './cbApiService'
import type { 
  ConvertibleBondQuote, 
  ConvertibleBondListItem,
  CbQuoteApiResponse
} from './types/cbTypes'
import type { Bar } from '../market/market'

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
  const cbListPageSize = ref(20)
  const cbListTotal = ref(0)
  const listMarket = ref<'SH' | 'SZ'>('SH')
  
  // UI相关状态
  const showBackTop = ref(false)
  const isIconRotating = ref(false)
  const showMonitor = ref(false)
  
  // K线图相关状态
  const kCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>('day')
  const klineBars = ref<Bar[]>([])
  const klineLoading = ref(false)
  let klineController: AbortController | null = null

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
    
    // 根据可转债代码前缀自动推断市场参数
    const correctMarket = getMarketFromSymbol(symbol)
    
    let lastError: any = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await CbApiService.quote.getQuote({
          symbol: symbol,
          market: correctMarket
        })
        
        // 检查响应结构
        if (response && typeof response === 'object') {
          // 情况1: 标准的CbApiResponse格式 (有success和data属性)
          if ('success' in response) {
            if (response.success && response.data) {
              // 将API返回的数据转换为前端需要的格式
              const apiData = response.data as unknown as CbQuoteApiResponse
              const quoteData = {
                symbol: apiData.symbol,
                name: apiData.name,
                market: apiData.market,
                lastPrice: parseFloat(apiData.last || '0'),
                change: parseFloat(apiData.last || '0') - parseFloat(apiData.pre_close || '0'),
                changePercent: parseFloat(apiData.last || '0') && parseFloat(apiData.pre_close || '0') 
                  ? ((parseFloat(apiData.last || '0') - parseFloat(apiData.pre_close || '0')) / parseFloat(apiData.pre_close || '1')) * 100
                  : 0,
                volume: parseInt(apiData.volume || '0'),
                turnover: parseFloat(apiData.amount || '0'),
                open: parseFloat(apiData.open || '0'),
                high: parseFloat(apiData.high || '0'),
                low: parseFloat(apiData.low || '0'),
                prevClose: parseFloat(apiData.pre_close || '0'),
                conversionPremium: 0, // API未提供，设置默认值
                bondYield: 0, // API未提供，设置默认值
                impliedVolatility: 0, // API未提供，设置默认值
                underlyingPrice: 0, // API未提供，设置默认值
                underlyingChange: 0, // API未提供，设置默认值
                underlyingChangePercent: 0, // API未提供，设置默认值
                updateTime: apiData.timestamp || new Date().toISOString()
              };
              
              currentQuote.value = quoteData;
              
              // 获取K线图数据，使用自动推断的市场参数
              fetchKlineData(symbol, kCategory.value);
              
              return; // 成功获取数据，退出重试循环
            }
          } 
          // 情况2: 直接返回数据对象格式 (没有success属性，但有symbol等数据属性)
          else if ('symbol' in response && 'name' in response && 'last' in response) {
            // 直接返回了数据对象，而不是包装在data属性中
            const apiData = response as unknown as CbQuoteApiResponse
            const quoteData = {
              symbol: apiData.symbol,
              name: apiData.name,
              market: apiData.market,
              lastPrice: parseFloat(apiData.last || '0'),
              change: parseFloat(apiData.last || '0') - parseFloat(apiData.pre_close || '0'),
              changePercent: parseFloat(apiData.last || '0') && parseFloat(apiData.pre_close || '0') 
                ? ((parseFloat(apiData.last || '0') - parseFloat(apiData.pre_close || '0')) / parseFloat(apiData.pre_close || '1')) * 100
                : 0,
              volume: parseInt(apiData.volume || '0'),
              turnover: parseFloat(apiData.amount || '0'),
              open: parseFloat(apiData.open || '0'),
              high: parseFloat(apiData.high || '0'),
              low: parseFloat(apiData.low || '0'),
              prevClose: parseFloat(apiData.pre_close || '0'),
              conversionPremium: 0, // API未提供，设置默认值
              bondYield: 0, // API未提供，设置默认值
              impliedVolatility: 0, // API未提供，设置默认值
              underlyingPrice: 0, // API未提供，设置默认值
              underlyingChange: 0, // API未提供，设置默认值
              underlyingChangePercent: 0, // API未提供，设置默认值
              updateTime: apiData.timestamp || new Date().toISOString()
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
    console.error('❌ [可转债查询] 查询失败:', lastError);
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
      fetchKlineData(currentQuote.value.symbol, category)
    }
  }

  // 根据可转债代码前缀推断市场参数
  const getMarketFromSymbol = (symbol: string): 'SH' | 'SZ' => {
    // 沪市可转债代码以"11"开头
    if (symbol.startsWith('11')) {
      return 'SH'
    }
    // 深市可转债代码以"12"开头
    else if (symbol.startsWith('12')) {
      return 'SZ'
    }
    // 如果无法根据前缀判断，默认使用SZ
    else {
      return 'SZ'
    }
  }

  // K线图数据获取
  const fetchKlineData = async (symbol: string, category: string = 'day', adjust: string = 'none') => {
    // 根据可转债代码前缀自动推断市场参数
    const correctMarket = getMarketFromSymbol(symbol)
    
    if (!symbol || !correctMarket) return
    
    try {
      klineLoading.value = true
      
      // 取消之前的请求
      if (klineController) {
        klineController.abort();
      }
      
      // 创建新的控制器
      klineController = new AbortController();
      
      // 调用可转债K线图API
      const response = await CbApiService.data.getCbBars(symbol, correctMarket as 'SH' | 'SZ', category, 200, adjust as 'none' | 'qfq' | 'hfq')
      if (response.success && response.data) {
        klineBars.value = response.data
      } else {
        klineBars.value = []
      }
    } catch (error: any) {
      // 忽略取消的请求错误
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        return;
      }
      // 获取K线图数据失败，静默处理
      console.error('获取可转债K线数据失败:', error)
      klineBars.value = []
    } finally {
      klineLoading.value = false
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
      // 获取市场概览失败，使用模拟数据作为后备方案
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
  
  const handleFetchCbList = async (retryCount = 0) => {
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
      // 修复：API要求必须传递市场参数，当为'ALL'时默认使用'SZ'
      
      requestParams.market = listMarket.value;
      
      console.log(`[useConvertibleBond] 获取可转债列表，参数:`, requestParams);

      // 使用正确的接口 /api/cb/list-paged
      const response = await CbApiService.list.listPaged({
        ...requestParams,
        page: requestParams.page,
        pageSize: requestParams.pageSize,
        market: requestParams.market
      } as any, fetchController.signal)
      
      // 检查请求是否已被取消
      if (fetchController.signal.aborted) {
        console.log('[useConvertibleBond] 可转债列表请求被取消');
        return;
      }
      
      console.log('[useConvertibleBond] API响应:', response);
      
      // 处理不同格式的API响应
      if (response.success !== undefined) {
        // 标准格式: { success: boolean, data: {...}, message?: string }
        if (response.success && response.data) {
          cbListItems.value = response.data.items
          cbListTotal.value = response.data.total
          console.log(`[useConvertibleBond] 成功获取可转债列表，共${response.data.total}条数据`);
        } else {
          // 即使success为false，也可能是有数据的，比如部分数据获取成功
          if (response.data && response.data.items) {
            cbListItems.value = response.data.items
            cbListTotal.value = response.data.total || 0
            console.log(`[useConvertibleBond] 成功获取可转债列表，共${response.data.total || 0}条数据`);
          } else {
            const errorMessage = response.message || '获取数据失败';
            console.error('[useConvertibleBond] API返回错误:', errorMessage, '响应数据:', response);
            throw new Error(errorMessage);
          }
        }
      } else if (response.items !== undefined) {
        // 直接返回数据格式: { items: [...], total: number, ... }
        cbListItems.value = response.items
        cbListTotal.value = response.total || response.count || 0
        console.log(`[useConvertibleBond] 成功获取可转债列表，共${response.total || response.count || 0}条数据`);
      } else {
        // 无法识别的响应格式
        const errorMessage = 'API响应格式不正确';
        console.error('[useConvertibleBond] API响应格式错误:', errorMessage, '响应数据:', response);
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      // 检查请求是否已被取消
      if (fetchController?.signal?.aborted) {
        console.log('[useConvertibleBond] 可转债列表请求被取消');
        return;
      }
      
      // 忽略取消的请求错误
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        console.log('[useConvertibleBond] 可转债列表请求被取消');
        return;
      }
      
      console.error(`[useConvertibleBond] 获取可转债列表失败 (重试次数: ${retryCount}):`, error);
      
      // 如果是超时错误且还有重试机会，延迟后重试
      if (error?.code === 'ECONNABORTED' && retryCount < 2) {
        // 指数退避策略：等待 1秒 * 2^retryCount
        const delay = Math.pow(2, retryCount) * 1000;
        console.log(`[useConvertibleBond] 将在 ${delay}ms 后重试获取可转债列表`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return handleFetchCbList(retryCount + 1);
      }
      
      // 只有在不是取消错误的情况下才输出这个错误日志
      console.error('获取可转债列表失败:', error);
      // 显示用户友好的错误信息
      // 这里可以考虑使用 Element Plus 的消息提示组件
      // 例如: ElMessage.error('获取可转债列表失败，请稍后重试');
    } finally {
      // 只有当请求没有被取消时才设置loading为false
      if (fetchController?.signal?.aborted === false) {
        cbListLoading.value = false
      } else if (fetchController?.signal?.aborted === undefined) {
        // 如果没有控制器或信号未定义，也更新loading状态
        cbListLoading.value = false
      } else if (fetchController?.signal?.aborted === true) {
        // 请求被取消时确保loading状态被清除
        cbListLoading.value = false
      }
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
  
  const handleListMarketChange = (market: 'SH' | 'SZ') => {
    listMarket.value = market
    cbListPage.value = 1
    handleFetchCbList()
  }
  
  const handleCbListSearch = async (keyword: string, retryCount = 0) => {
    if (!keyword) {
      // 如果搜索关键词为空，重新获取列表
      handleFetchCbList()
      return
    }
    
    try {
      cbListLoading.value = true
      console.log(`[useConvertibleBond] 搜索可转债，关键词: ${keyword}`);
      
      // 创建新的控制器
      const searchController = new AbortController();
      
      const response = await CbApiService.list.searchCb({
        keyword,
        limit: cbListPageSize.value
      }, searchController.signal)
      
      if (response.success && response.data) {
        cbListItems.value = response.data
        cbListTotal.value = response.data.length
        console.log(`[useConvertibleBond] 成功搜索到${response.data.length}条可转债数据`);
      } else {
        throw new Error(response.message || '搜索失败');
      }
    } catch (error: any) {
      // 忽略取消的请求错误
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
        console.log('[useConvertibleBond] 可转债搜索请求被取消');
        return;
      }
      
      console.error(`[useConvertibleBond] 搜索可转债失败 (重试次数: ${retryCount}):`, error);
      
      // 如果是超时错误且还有重试机会，延迟后重试
      if (error?.code === 'ECONNABORTED' && retryCount < 2) {
        // 指数退避策略：等待 1秒 * 2^retryCount
        const delay = Math.pow(2, retryCount) * 1000;
        console.log(`[useConvertibleBond] 将在 ${delay}ms 后重试搜索可转债`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return handleCbListSearch(keyword, retryCount + 1);
      }
      
      // 只有在不是取消错误的情况下才输出这个错误日志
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
    if (klineController) {
      klineController.abort();
    }
  })
  
  // 返回所有需要的响应式状态和方法
  return {
    // 响应式状态
    querySymbol,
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
    klineBars,
    klineLoading,
    overview,
    
    // 方法
    goBack,
    clearQuery,
    handleQuery,
    fetchKlineData,
    handleKCategoryChange,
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