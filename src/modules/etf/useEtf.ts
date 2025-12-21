import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { useEtfMarket } from './composables/useEtfMarket'
import { useEtfRealtimeKline } from './composables/useEtfRealtimeKline'
import { useEtfQuoteWs } from './composables/useEtfQuoteWs'
import { fetchEtfQuote } from './adapters/etfQuoteAdapter'
import http from '@/api/http'

// ETF列表项类型
export interface EtfItem {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
  lastPrice: number
  changePercent: number
  volume: number
  amount: number
  category?: string
  open?: number
  high?: number
  low?: number
  preClose?: number
}

// 市场概览类型
interface MarketOverview {
  totalEtfs: number
  avgChangePercent: number
  totalVolume: number
  totalAmount: number
  risingCount: number
  shCount: number
  szCount: number
  shPercentage: number
  szPercentage: number
  topCategories: Array<{ name: string; count: number }>
}

export function useEtf() {
  // 响应式状态
  const querySymbol = ref('')
  const queryMarket = ref<'SH' | 'SZ'>('SH')
  const currentQuote = ref<any>(null)
  const kCategory = ref('day')
  const showBackTop = ref(false)
  const isIconRotating = ref(false)
  
  // 保存上一次查询的symbol和market，用于检测手动切换
  const previousSymbol = ref<string | null>(null)
  const previousMarket = ref<'SH' | 'SZ' | null>(null)
  
  // 组件刷新key，用于强制刷新特定组件
  const componentRefreshKey = ref(0)

  // ETF列表相关状态
  const etfListLoading = ref(false)
  const etfListItems = ref<EtfItem[]>([])
  const etfListPage = ref(1)
  const etfListPageSize = ref(20)
  const etfListTotal = ref(0)
  const listMarket = ref<'SH' | 'SZ'>('SH')
  
  // 缓存和防抖相关
  const etfListCache = new Map<string, { data: EtfItem[], total: number, timestamp: number }>()
  const CACHE_DURATION = 2 * 60 * 1000 // 2分钟缓存
  const DEBOUNCE_DELAY = 300 // 防抖延迟300ms
  let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null
  const pendingRequests = new Map<string, Promise<any>>()

  // 市场概览状态
  const overview = ref<MarketOverview>({
    totalEtfs: 0,
    avgChangePercent: 0,
    totalVolume: 0,
    totalAmount: 0,
    risingCount: 0,
    shCount: 0,
    szCount: 0,
    shPercentage: 0,
    szPercentage: 0,
    topCategories: []
  })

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

  // 实时报价WebSocket
  const {
    quoteData: quoteWsData,
    loading: quoteLoading,
    error: quoteError,
    wsConnected: quoteWsConnected,
    connect: connectQuote,
    disconnect: disconnectQuote,
    updateParams: updateQuoteParams
  } = useEtfQuoteWs({
    symbol: querySymbol.value,
    market: queryMarket.value,
    enabled: false
  })

  // 计算属性
  const adaptedQuote = computed(() => {
    if (!currentQuote.value) return null
    return {
      ...currentQuote.value,
      name: currentQuote.value.name || wsName.value || klineName.value || currentQuote.value.symbol || ''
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
    // 验证参数
    if (!symbol || !symbol.trim()) {
      ElMessage.warning('请输入ETF代码')
      return
    }

    const trimmedSymbol = symbol.trim()
    const effectiveMarket = market || queryMarket.value

    // 验证market参数
    if (!effectiveMarket || (effectiveMarket !== 'SH' && effectiveMarket !== 'SZ')) {
      ElMessage.warning('请选择有效的市场')
      return
    }

    // 检测是否是手动切换symbol（之前有查询过，且symbol或market发生了变化）
    const isManualSwitch = previousSymbol.value !== null && 
                          previousMarket.value !== null &&
                          (previousSymbol.value !== trimmedSymbol || previousMarket.value !== effectiveMarket)

    // 如果是手动切换，先关闭所有连接，然后局部刷新相关组件
    if (isManualSwitch) {
      // 关闭所有WebSocket和SSE连接（使用try-catch避免错误）
      try {
        setKlineEnabled(false)
        unsubscribeKline()
        disconnectQuote()
      } catch (error) {
        console.warn('[useEtf] 关闭连接时出错:', error)
      }
      
      // 清理状态
      clearMarketQuery()
      
      // 不再更新URL参数，避免改变浏览器地址栏
      // const url = new URL(window.location.href)
      // url.searchParams.set('symbol', trimmedSymbol)
      // url.searchParams.set('market', effectiveMarket)
      // window.history.replaceState({}, '', url.toString())
      
      // 清空当前报价，触发组件重新渲染
      currentQuote.value = null
      
      // 清空K线数据
      klineBars.value = []
      klineName.value = ''
      
      // 更新组件刷新key，强制刷新组件
      componentRefreshKey.value++
      
      // 等待一小段时间确保连接完全关闭（增加到300ms，给WebSocket更多时间）
      await new Promise(resolve => setTimeout(resolve, 300))
    }

    // 更新当前查询的symbol和market
    querySymbol.value = trimmedSymbol
    queryMarket.value = effectiveMarket
    
    // 保存当前查询的symbol和market作为下一次的前一次值
    previousSymbol.value = trimmedSymbol
    previousMarket.value = effectiveMarket
    
    // 不再更新URL参数，避免改变浏览器地址栏
    // if (!isManualSwitch) {
    //   const url = new URL(window.location.href)
    //   url.searchParams.set('symbol', trimmedSymbol)
    //   url.searchParams.set('market', effectiveMarket)
    //   window.history.replaceState({}, '', url.toString())
    // }

    try {
      // 获取ETF报价
      const quote = await fetchEtfQuote(trimmedSymbol, effectiveMarket)
      
      // 即使报价获取失败，也尝试设置一个基本的quote对象，以便显示K线图表
      if (!quote) {
        currentQuote.value = {
          symbol: trimmedSymbol,
          market: effectiveMarket,
          name: '',
          lastPrice: 0,
          change: 0,
          changePercent: 0
        }
      } else {
        currentQuote.value = quote
      }

      // 只有在参数有效时才启用实时K线和连接报价WebSocket
      if (trimmedSymbol && effectiveMarket) {
        // 先获取初始K线数据，确保图表有数据可显示
        try {
          await fetchKlineData(trimmedSymbol, effectiveMarket, kCategory.value)
        } catch (error) {
          // 初始K线数据获取失败，继续执行
        }
        
        // 先更新参数，再启用实时K线（避免在参数为空时订阅）
        updateKlineParams(trimmedSymbol, effectiveMarket, kCategory.value)
        setKlineEnabled(true)

        // 更新报价WebSocket参数并连接
        // 确保在下一个tick更新参数，避免竞态条件
        nextTick(() => {
          updateQuoteParams(trimmedSymbol, effectiveMarket)
        })
      } else {
        // 如果参数无效，禁用实时K线和断开报价WebSocket
        setKlineEnabled(false)
        disconnectQuote()
      }
    } catch (error: any) {
      console.error('查询ETF失败:', error)
      const errorMessage = error?.message || '查询失败，请重试'
      
      // 即使报价获取失败，也尝试设置一个基本的quote对象，以便显示K线图表
      if (!currentQuote.value) {
        currentQuote.value = {
          symbol: trimmedSymbol,
          market: effectiveMarket,
          name: '',
          lastPrice: 0,
          change: 0,
          changePercent: 0
        }
        
        // 尝试获取K线数据
        try {
          await fetchKlineData(trimmedSymbol, effectiveMarket, kCategory.value)
        } catch (klineError) {
          // K线数据获取也失败
        }
      }
      
      // 如果错误信息包含"API返回空数据"，提供更友好的提示
      if (errorMessage.includes('API返回空数据')) {
        ElMessage.warning('该ETF暂无报价数据，请稍后再试')
      } else {
        ElMessage.error(errorMessage)
      }
    }
  }

  const clearQuery = () => {
    querySymbol.value = ''
    currentQuote.value = null
    clearMarketQuery()
    setKlineEnabled(false)
    disconnectQuote()
    // 清除之前的查询记录
    previousSymbol.value = null
    previousMarket.value = null
  }

  const fetchKlineDataHandler = async (symbol: string, category: string, market?: 'SH' | 'SZ') => {
    if (!symbol || !market) {
      // 参数无效，跳过K线数据获取
      return
    }

    try {
      await fetchKlineData(symbol, market, category)
      kCategory.value = category
    } catch (error: any) {
      console.error('获取K线数据失败:', error, { symbol, market, category })
      // 不抛出错误，让组件处理空数据状态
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

  // 清理过期缓存
  const cleanupCache = () => {
    const now = Date.now()
    for (const [key, value] of etfListCache.entries()) {
      if (now - value.timestamp > CACHE_DURATION) {
        etfListCache.delete(key)
      }
    }
  }

  // 统一数据格式转换
  const normalizeEtfItem = (item: any): EtfItem => {
    return {
      symbol: item.symbol || '',
      name: item.name || '',
      market: item.market || 'SH',
      // 优先使用 last_price（与后端统一），兼容 lastPrice 和 last
      lastPrice: parseFloat(item.last_price || item.lastPrice || item.last || 0),
      changePercent: parseFloat(item.changePercent || item.change_percent || 0),
      volume: parseInt(item.volume || 0),
      amount: parseFloat(item.amount || item.turnover || 0),
      category: item.category || '其他',
      open: parseFloat(item.open || 0),
      high: parseFloat(item.high || 0),
      low: parseFloat(item.low || 0),
      preClose: parseFloat(item.preClose || item.pre_close || 0)
    }
  }

  // ETF列表相关方法 - 优化版
  const handleFetchEtfList = async (
    market: 'SH' | 'SZ' = listMarket.value, 
    page: number = etfListPage.value, 
    size: number = etfListPageSize.value,
    query?: string,
    forceRefresh: boolean = false
  ) => {
    // 清理过期缓存
    cleanupCache()
    
    // 生成缓存键
    const cacheKey = `etf-list:${market}:${page}:${size}:${query || ''}`
    
    // 检查缓存（除非强制刷新）
    if (!forceRefresh) {
      const cached = etfListCache.get(cacheKey)
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        etfListItems.value = cached.data
        etfListTotal.value = cached.total
        etfListPage.value = page
        etfListPageSize.value = size
        return
      }
    }
    
    // 检查是否有正在进行的相同请求
    if (pendingRequests.has(cacheKey)) {
      try {
        const result = await pendingRequests.get(cacheKey)!
        // 修正：确保正确处理响应数据，而不是直接访问.items
        if (result && result.data) {
          // 如果result是AxiosResponse对象，需要访问result.data
          const data = result.data;
          // 处理不同的响应结构
          let items: EtfItem[] = [];
          let total = 0;
          
          // 结构1: data.data 是数组
          if (data.data && Array.isArray(data.data)) {
            items = data.data.map(normalizeEtfItem);
            total = data.total || data.count || data.data.length;
          }
          // 结构2: data 包含 items
          else if (data.items && Array.isArray(data.items)) {
            items = data.items.map(normalizeEtfItem);
            total = data.total || data.count || data.items.length;
          }
          // 结构3: data 本身就是数组
          else if (Array.isArray(data)) {
            items = data.map(normalizeEtfItem);
            total = data.length;
          }
          
          etfListItems.value = items;
          etfListTotal.value = total;
          etfListPage.value = page;
          etfListPageSize.value = size;
        }
        return
      } catch (err) {
        // 如果现有请求失败，继续执行新的请求
        pendingRequests.delete(cacheKey)
      }
    }

    etfListLoading.value = true
    
    // 构建请求参数
    const params: any = {
      market,
      page,
      size
    }
    if (query && query.trim()) {
      params.query = query.trim()
    }

    // 创建请求Promise
    const requestPromise = (async () => {
      try {
        // 使用API获取真实数据
        const response = await http.get('/api/etf/list-paged', { params })
        
        // 处理不同的响应结构
        let items: EtfItem[] = []
        let total = 0
        
        // 检查响应结构
        if (response) {
          // 结构1: response.data.data 是数组（实际API响应结构）
          if (response.data && response.data.data && Array.isArray(response.data.data)) {
            items = response.data.data.map(normalizeEtfItem)
            total = response.data.total || response.data.count || response.data.data.length
          }
          // 结构2: response.data 包含 items 和 count/total
          else if (response.data && response.data.items && Array.isArray(response.data.items)) {
            items = response.data.items.map(normalizeEtfItem)
            total = response.data.total || response.data.count || response.data.items.length
          }
          // 结构3: response.data.data 包含 items
          else if (response.data && response.data.data && response.data.data.items && Array.isArray(response.data.data.items)) {
            items = response.data.data.items.map(normalizeEtfItem)
            total = response.data.data.total || response.data.data.count || response.data.data.items.length
          }
          // 结构4: response.data 本身就是数组
          else if (response.data && Array.isArray(response.data)) {
            items = response.data.map(normalizeEtfItem)
            total = response.data.length
          }
          // 结构5: response.data 本身包含 items（修正：访问response.data.items而不是response.items）
          else if (response.data && response.data.items && Array.isArray(response.data.items)) {
            items = response.data.items.map(normalizeEtfItem)
            total = response.data.total || response.data.count || response.data.items.length
          }
          // 结构6: response.data 本身就是数组
          else if (Array.isArray(response.data)) {
            items = response.data.map(normalizeEtfItem)
            total = response.data.length
          }
        }
        
        // 更新缓存（即使数据为空也缓存，避免频繁请求）
        etfListCache.set(cacheKey, {
          data: items,
          total,
          timestamp: Date.now()
        })
        
        return { items, total }
      } catch (error: any) {
        console.error('ETF列表API请求失败:', error)
        // 重新抛出错误，让外层处理
        throw error
      }
    })()

    // 保存请求Promise用于去重
    pendingRequests.set(cacheKey, requestPromise)

    try {
      const result = await requestPromise
      
      if (result && result.items) {
        etfListItems.value = result.items
        etfListTotal.value = result.total || result.items.length
        etfListPage.value = page
        etfListPageSize.value = size
      } else {
        // API返回空数据
        etfListItems.value = []
        etfListTotal.value = 0
        etfListPage.value = page
        etfListPageSize.value = size
      }
    } catch (error: any) {
      console.error('获取ETF列表失败:', error)
      console.error('错误详情:', {
        message: error?.message,
        response: error?.response,
        status: error?.response?.status,
        data: error?.response?.data
      })
      
      // 显示错误信息
      const errorMessage = error?.response?.data?.message || error?.message || '获取ETF列表失败，请稍后重试'
      ElMessage.error(errorMessage)
      
      // 清空数据
      etfListItems.value = []
      etfListTotal.value = 0
    } finally {
      etfListLoading.value = false
      // 清理pending请求
      pendingRequests.delete(cacheKey)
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
    // 清除之前的防抖定时器
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer)
      searchDebounceTimer = null
    }
    
    // 如果查询为空，直接刷新列表
    if (!query || !query.trim()) {
      handleFetchEtfList(listMarket.value, 1, etfListPageSize.value, undefined, true)
      return
    }
    
    // 防抖处理
    searchDebounceTimer = setTimeout(async () => {
      await handleFetchEtfList(listMarket.value, 1, etfListPageSize.value, query, true)
      searchDebounceTimer = null
    }, DEBOUNCE_DELAY)
  }

  const handleEtfListRefresh = () => {
    // 清除相关缓存
    const cacheKeyPrefix = `etf-list:${listMarket.value}:`
    for (const key of etfListCache.keys()) {
      if (key.startsWith(cacheKeyPrefix)) {
        etfListCache.delete(key)
      }
    }
    handleFetchEtfList(listMarket.value, etfListPage.value, etfListPageSize.value, undefined, true)
  }

  const handleViewEtfDetails = (etf: any) => {
    if (!etf) {
      return
    }
    
    const symbol = etf.symbol || etf.id
    const market = etf.market || (symbol && (symbol.startsWith('510') || symbol.startsWith('511') || 
      symbol.startsWith('512') || symbol.startsWith('513') || symbol.startsWith('515') || 
      symbol.startsWith('516') || symbol.startsWith('517') || symbol.startsWith('518') || 
      symbol.startsWith('588')) ? 'SH' : 'SZ')
    
    if (!symbol) {
      ElMessage.warning('ETF代码无效')
      return
    }
    
    if (!market || (market !== 'SH' && market !== 'SZ')) {
      ElMessage.warning('ETF市场无效')
      return
    }
    
    handleQuery(symbol, market as 'SH' | 'SZ')
  }

  // 市场概览相关方法 - 优化版
  const refreshOverview = async () => {
    try {
      // 使用统一的http工具并发请求，使用分页接口获取总数
      const [shResponse, szResponse] = await Promise.allSettled([
        http.get('/api/etf/list-paged', { params: { market: 'SH', page: 1, size: 1 } }),
        http.get('/api/etf/list-paged', { params: { market: 'SZ', page: 1, size: 1 } })
      ])
      
      // 处理响应数据
      let shCount = 0
      let szCount = 0
      
      if (shResponse.status === 'fulfilled' && shResponse.value?.data) {
        const shData = shResponse.value.data
        // 尝试多种响应结构
        if (shData.total !== undefined) {
          shCount = shData.total
        } else if (shData.count !== undefined) {
          shCount = shData.count
        } else if (shData.data && shData.data.total !== undefined) {
          shCount = shData.data.total
        } else if (shData.data && Array.isArray(shData.data)) {
          // 如果没有total，尝试从实际数据估算
          shCount = shData.data.length
        } else if (Array.isArray(shData)) {
          shCount = shData.length
        }
      }
      
      if (szResponse.status === 'fulfilled' && szResponse.value?.data) {
        const szData = szResponse.value.data
        // 尝试多种响应结构
        if (szData.total !== undefined) {
          szCount = szData.total
        } else if (szData.count !== undefined) {
          szCount = szData.count
        } else if (szData.data && szData.data.total !== undefined) {
          szCount = szData.data.total
        } else if (szData.data && Array.isArray(szData.data)) {
          // 如果没有total，尝试从实际数据估算
          szCount = szData.data.length
        } else if (Array.isArray(szData)) {
          szCount = szData.length
        }
      }
      
      // 如果API失败，使用ETF列表数据估算或显示0
      if (shResponse.status === 'rejected' || szResponse.status === 'rejected') {
        // 如果API失败，尝试使用ETF列表数据估算
        if (etfListItems.value.length > 0) {
          shCount = listMarket.value === 'SH' ? etfListItems.value.length : Math.floor(etfListItems.value.length * 0.6)
          szCount = listMarket.value === 'SZ' ? etfListItems.value.length : Math.floor(etfListItems.value.length * 0.4)
        }
        // 如果列表数据也没有，则显示0
      }
      
      const totalEtfs = shCount + szCount
      
      // 计算统计数据（仅使用实际数据）
      let avgChangePercent = 0
      let totalVolume = 0
      let risingCount = 0
      
      if (etfListItems.value.length > 0) {
        // 使用实际数据计算
        const validItems = etfListItems.value.filter(item => item.changePercent !== undefined && !isNaN(item.changePercent))
        if (validItems.length > 0) {
          avgChangePercent = validItems.reduce((sum, item) => sum + item.changePercent, 0) / validItems.length
          totalVolume = validItems.reduce((sum, item) => sum + (item.volume || 0), 0)
          risingCount = validItems.filter(item => item.changePercent > 0).length
        }
      }
      
      // 计算百分比
      const shPercentage = totalEtfs > 0 ? (shCount / totalEtfs) * 100 : 0
      const szPercentage = totalEtfs > 0 ? (szCount / totalEtfs) * 100 : 0
      
      // 计算热门分类（仅基于实际数据）
      const categoryMap = new Map<string, number>()
      if (etfListItems.value.length > 0) {
        etfListItems.value.forEach(item => {
          const category = item.category || '其他'
          categoryMap.set(category, (categoryMap.get(category) || 0) + 1)
        })
      }
      
      const topCategories = Array.from(categoryMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 4)
        .filter(cat => cat.count > 0)
      
      // 计算总成交额（如果有成交额数据，否则使用成交量估算）
      let totalAmount = 0
      if (etfListItems.value.length > 0) {
        totalAmount = etfListItems.value.reduce((sum, item) => sum + (item.amount || 0), 0)
      }
      
      overview.value = {
        totalEtfs,
        avgChangePercent: parseFloat(avgChangePercent.toFixed(2)),
        totalVolume,
        totalAmount, // 添加总成交额
        risingCount,
        shCount,
        szCount,
        shPercentage: parseFloat(shPercentage.toFixed(1)),
        szPercentage: parseFloat(szPercentage.toFixed(1)),
        topCategories
      }
    } catch (error) {
      console.error('获取市场概览失败:', error)
      // 使用默认值避免显示错误
      overview.value = {
        totalEtfs: 0,
        avgChangePercent: 0,
        totalVolume: 0,
        totalAmount: 0,
        risingCount: 0,
        shCount: 0,
        szCount: 0,
        shPercentage: 0,
        szPercentage: 0,
        topCategories: []
      }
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
    
    // 检查URL参数，如果有symbol则自动查询
    const urlParams = new URLSearchParams(window.location.search)
    const urlSymbol = urlParams.get('symbol')
    const urlMarket = urlParams.get('market') as 'SH' | 'SZ' | null
    
    if (urlSymbol && urlMarket && (urlMarket === 'SH' || urlMarket === 'SZ')) {
      // 延迟执行，确保其他初始化完成
      setTimeout(() => {
        handleQuery(urlSymbol, urlMarket)
      }, 100)
    }
  })

  // 组件卸载时清理
  onBeforeUnmount(() => {
    setKlineEnabled(false)
    disconnectQuote()
    window.removeEventListener('scroll', handleScroll)
    
    // 清理防抖定时器
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer)
      searchDebounceTimer = null
    }
    
    // 清理pending请求
    pendingRequests.clear()
  })

  return {
    // 响应式状态
    querySymbol,
    queryMarket,
    currentQuote,
    kCategory,
    klineBars,
    klineName,
    realtimeBars,
    wsName,
    showBackTop,
    isIconRotating,
    listMarket,
    etfListLoading,
    etfListItems,
    etfListPage,
    etfListPageSize,
    etfListTotal,
    overview,
    componentRefreshKey, // 组件刷新key
    
    // 计算属性
    adaptedQuote,
    isLoading,
    hasError,
    wsConnected,
    quoteWsConnected,
    quoteWsData,
    
    // 方法
    goBack,
    handleQuery,
    clearQuery,
    fetchKlineData: fetchKlineDataHandler,
    handleIconHover,
    handleIconLeave,
    scrollToTop,
    subscribeKline,
    unsubscribeKline,
    connectQuote,
    disconnectQuote,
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
