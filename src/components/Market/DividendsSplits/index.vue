<template>
  <div class="dividends-splits">
    <div v-if="!symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center">
        <div class="loading-content">
          <el-icon class="loading-icon"><Loading /></el-icon>
          <p class="loading-text">正在加载分红扩股数据...</p>
          <el-skeleton :rows="5" animated class="skeleton-loader" />
          <div class="loading-progress">
            <el-progress 
              :percentage="loadingProgress" 
              :show-text="false" 
              status="success"
              :stroke-width="3"
            />
            <span class="progress-text">{{ loadingProgress }}%</span>
          </div>
        </div>
      </div>
      
      <div v-else-if="error" class="center">
        <el-alert :title="error" type="error" show-icon>
          <template #default>
            <div class="error-content">
              <p>{{ error }}</p>
              <el-button type="primary" size="small" @click="refreshData">
                重新加载
              </el-button>
            </div>
          </template>
        </el-alert>
      </div>

      <div v-else-if="!hasData" class="center">
        <el-empty description="暂无分红扩股数据" />
      </div>

      <div v-else class="dividends-modules">
        <!-- 最新分红扩股组件 -->
        <el-collapse v-model="activeCollapseItems" class="dividends-collapse">
          <el-collapse-item 
            name="latest" 
            :disabled="!hasLatestData"
            class="dividends-collapse-item"
          >
            <template #title>
              <div class="collapse-title">
                <div class="header-left">
                  <el-icon class="header-icon"><TrendCharts /></el-icon>
                  <div class="header-content">
                    <h3 class="header-title">最新分红扩股</h3>
                    <span class="header-subtitle">Latest Dividends & Stock Splits</span>
                  </div>
                </div>
              </div>
            </template>
            <template #default>
              <div v-if="hasLatestData" class="content-wrapper">
                <LatestDividendsSplits :data="data" />
              </div>
              <div v-else class="empty-state">
                <el-icon class="empty-state-icon"><TrendCharts /></el-icon>
                <div class="empty-state-text">
                  <p>暂无最新分红扩股数据</p>
                  <p>该股票可能尚未进行分红扩股操作</p>
                </div>
              </div>
            </template>
          </el-collapse-item>

          <!-- 分红组件 -->
          <el-collapse-item 
            name="dividends" 
            :disabled="!hasDividendData"
            class="dividends-collapse-item"
          >
            <template #title>
              <div class="collapse-title">
                <div class="header-left">
                  <el-icon class="header-icon"><Money /></el-icon>
                  <div class="header-content">
                    <h3 class="header-title">分红历史</h3>
                    <span class="header-subtitle">Dividend History</span>
                  </div>
                </div>
              </div>
            </template>
            <template #default>
              <div v-if="hasDividendData" class="content-wrapper">
                <Dividends 
                  :dividend-history="data?.dividendHistory || []"
                  :dividend-summary="dividendSummary"
                />
              </div>
              <div v-else class="empty-state">
                <el-icon class="empty-state-icon"><Money /></el-icon>
                <div class="empty-state-text">
                  <p>暂无分红历史数据</p>
                  <p>该股票可能尚未进行分红操作</p>
                </div>
              </div>
            </template>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { Loading, TrendCharts, Money } from '@element-plus/icons-vue'
import { getApiService, API_SERVICE_KEYS } from '@/core'
import LatestDividendsSplits from './LatestDividendsSplits.vue'
import Dividends from './Dividends.vue'

// 使用动态导入获取解析函数，避免直接依赖
let parseDividendsSplits: any = null
let DividendsSplitsData: any = null

// 初始化解析函数（通过动态导入，避免直接依赖）
onMounted(async () => {
  const dividendsSplitsParserModule = await import('@/modules/market/parsers/dividendsSplitsParser').catch(() => null)
  if (dividendsSplitsParserModule) {
    parseDividendsSplits = dividendsSplitsParserModule.parseDividendsSplits
    DividendsSplitsData = dividendsSplitsParserModule.DividendsSplitsData
  }
})

// Props
interface Props {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

const props = withDefaults(defineProps<Props>(), {
  symbol: '',
  market: 'SZ',
  limit: 1
})

// 响应式数据
const loading = ref(false)
const error = ref('')
const data = ref<DividendsSplitsData | null>(null)
const rawContent = ref('')

// 防抖定时器
let debounceTimer: number | null = null

// 折叠面板状态管理
const activeCollapseItems = ref<string[]>([])

// 缓存管理
const cache = new Map<string, { data: DividendsSplitsData | null, rawContent: string, timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存

// 请求状态管理
const requestInProgress = ref(false)
const lastRequestKey = ref<string>('')

// 加载进度
const loadingProgress = ref(0)
let progressTimer: number | null = null

// 是否有分红数据
const hasDividendData = computed(() => {
  return data.value?.dividendHistory && data.value.dividendHistory.length > 0
})

// 是否有最新分红扩股数据
const hasLatestData = computed(() => {
  if (!data.value) return false
  
  // 检查是否有任何有效的统计数据
  return (
    data.value.dividendCount > 0 ||
    data.value.bonusCount > 0 ||
    data.value.additionalIssueCount > 0 ||
    data.value.rightsIssueCount > 0 ||
    (data.value.updateDate && data.value.updateDate.trim() !== '')
  )
})

// 计算属性
const hasData = computed(() => {
  if (!data.value) return false
  
  // 检查是否有任何有效数据
  return (
    (data.value.dividendHistory && data.value.dividendHistory.length > 0) ||
    data.value.dividendCount > 0 ||
    data.value.bonusCount > 0 ||
    data.value.additionalIssueCount > 0
  )
})

// 分红概述
const dividendSummary = computed(() => {
  if (!rawContent.value) return ''
  
  // 从原始内容中提取分红概述
  const summaryMatch = rawContent.value.match(/该股自[\d]+年上市以来累计分红[\d]+次，累计分红金额为[^。]+。/)
  return summaryMatch ? summaryMatch[0] : ''
})

// 缓存工具函数
const getCacheKey = (symbol: string, market: string, limit: number): string => {
  return `${symbol}-${market}-${limit}`
}

const getCachedData = (key: string): { data: DividendsSplitsData | null, rawContent: string } | null => {
  const cached = cache.get(key)
  if (!cached) return null
  
  const now = Date.now()
  if (now - cached.timestamp > CACHE_DURATION) {
    cache.delete(key)
    return null
  }
  
  return { data: cached.data, rawContent: cached.rawContent }
}

const setCachedData = (key: string, data: DividendsSplitsData | null, rawContent: string): void => {
  cache.set(key, {
    data,
    rawContent,
    timestamp: Date.now()
  })
}

// 清理过期缓存
const cleanExpiredCache = (): void => {
  const now = Date.now()
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      cache.delete(key)
    }
  }
}

// 性能监控
const performanceMonitor = {
  startTime: 0,
  endTime: 0,
  
  start() {
    this.startTime = performance.now()
  },
  
  end(label: string) {
    this.endTime = performance.now()
    const duration = this.endTime - this.startTime
    
    // 如果耗时超过1秒，记录性能警告（已移除调试日志）
    if (duration > 1000) {
      // 性能警告：耗时过长
    }
  }
}

const stopProgress = () => {
  if (progressTimer) {
    clearInterval(progressTimer)
    progressTimer = null
  }
  loadingProgress.value = 100
  setTimeout(() => {
    loadingProgress.value = 0
  }, 500)
}

// 进度条控制
const startProgress = () => {
  loadingProgress.value = 0
  progressTimer = setInterval(() => {
    if (loadingProgress.value < 90) {
      loadingProgress.value += Math.random() * 10
    }
  }, 200)
}

// 优化的数据解析函数
const parseDataOptimized = async (content: string) => {
  performanceMonitor.start()
  
  try {
    await nextTick()
    
    // 如果内容为空或只有空白字符，返回空数据结构
    if (!content || content.trim() === '') {
      data.value = {
        symbol: props.symbol || '',
        companyName: '',
        updateDate: '',
        potentialBonusAbility: false,
        potentialDividendAbility: false,
        potentialRightsIssueAbility: false,
        consecutiveNoDividendPeriods: 0,
        dividendCount: 0,
        dividendTotalAmount: '',
        bonusCount: 0,
        capitalExpansionMultiple: '',
        additionalIssueCount: 0,
        additionalIssueTotalAmount: '',
        rightsIssueCount: 0,
        rightsIssueTotalAmount: '',
        dividendHistory: []
      }
      performanceMonitor.end('数据解析(空数据)')
      return data.value
    }
    
    if (!parseDividendsSplits) {
      throw new Error('解析函数未初始化')
    }
    const parsed = parseDividendsSplits(content)
    data.value = parsed
    performanceMonitor.end('数据解析')
    return parsed
  } catch (error) {
    console.error('解析分红扩股数据失败:', error)
    // 解析失败时也返回空数据结构，而不是null
    data.value = {
      symbol: props.symbol || '',
      companyName: '',
      updateDate: '',
      potentialBonusAbility: false,
      potentialDividendAbility: false,
      potentialRightsIssueAbility: false,
      consecutiveNoDividendPeriods: 0,
      dividendCount: 0,
      dividendTotalAmount: '',
      bonusCount: 0,
      capitalExpansionMultiple: '',
      additionalIssueCount: 0,
      additionalIssueTotalAmount: '',
      rightsIssueCount: 0,
      rightsIssueTotalAmount: '',
      dividendHistory: []
    }
    performanceMonitor.end('数据解析(错误)')
    return data.value
  }
}

// 优化的防抖数据获取函数
const fetchDataDebounced = async () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  
  // 清理过期缓存
  cleanExpiredCache()
  
  debounceTimer = setTimeout(async () => {
    await fetchData()
  }, 200) // 减少防抖时间到200ms
}

// 获取数据
// 优化的数据获取函数
const fetchData = async () => {
  performanceMonitor.start()
  
  if (!props.symbol || !props.market) {
    error.value = '缺少必要的参数'
    performanceMonitor.end('数据获取(参数错误)')
    return
  }
  
  const cacheKey = getCacheKey(props.symbol, props.market, props.limit)
  
  // 检查缓存
  const cached = getCachedData(cacheKey)
  if (cached) {
    data.value = cached.data
    rawContent.value = cached.rawContent
    performanceMonitor.end('数据获取(缓存)')
    return
  }
  
  // 防止重复请求
  if (requestInProgress.value && lastRequestKey.value === cacheKey) {
    return
  }
  
  requestInProgress.value = true
  lastRequestKey.value = cacheKey
  loading.value = true
  error.value = ''
  
  // 开始进度条
  startProgress()

  try {
    // 通过依赖注入获取Market API服务，避免直接依赖
    const marketApiService = getApiService(API_SERVICE_KEYS.MARKET)
    if (!marketApiService) {
      throw new Error('Market API服务未注册')
    }
    // 使用类型断言访问dividendsSplits方法
    const response = await (marketApiService as any).dividendsSplits?.getDividendsSplits({
      symbol: props.symbol,
      market: props.market,
      limit: props.limit
    })
    if (!response) {
      throw new Error('获取分红扩股数据失败')
    }
    
    let contentToParse = ''
    
    // MarketApiService返回的是response.data，所以response就是实际的数据
    // 实际数据格式: { symbol: "000001", market: "SZ", count: 1, items: [...] }
    if (response && response.items && Array.isArray(response.items) && response.items.length > 0) {
      const firstItem = response.items[0]
      
      if (firstItem && typeof firstItem === 'object' && 'content' in firstItem) {
        // 处理content字段，即使为空字符串也是有效的情况
        contentToParse = firstItem.content || ''
      } else if (firstItem && typeof firstItem === 'string') {
        contentToParse = firstItem
      } else {
        error.value = '数据格式不符合预期'
        return
      }
    } else if (response && typeof response === 'object' && 'content' in response) {
      // 直接内容格式，content可能为空字符串
      contentToParse = (response as any).content || ''
    } else if (response && typeof response === 'string') {
      // 字符串格式
      contentToParse = response
    } else {
      error.value = 'API返回数据格式不符合预期'
      return
    }
    
    // 处理空内容的情况
    if (!contentToParse || contentToParse.trim() === '') {
      // 空内容表示该股票没有分红扩股数据，这是正常情况
      rawContent.value = ''
      data.value = {
        symbol: props.symbol || '',
        companyName: '',
        updateDate: '',
        potentialBonusAbility: false,
        potentialDividendAbility: false,
        potentialRightsIssueAbility: false,
        consecutiveNoDividendPeriods: 0,
        dividendCount: 0,
        dividendTotalAmount: '',
        bonusCount: 0,
        capitalExpansionMultiple: '',
        additionalIssueCount: 0,
        additionalIssueTotalAmount: '',
        rightsIssueCount: 0,
        rightsIssueTotalAmount: '',
        dividendHistory: []
      }
      
      // 缓存空数据
      setCachedData(cacheKey, data.value, '')
      return
    }
    
    rawContent.value = contentToParse
    await parseDataOptimized(contentToParse)
    
    // 缓存成功的数据
    setCachedData(cacheKey, data.value, rawContent.value)
    
    performanceMonitor.end('数据获取(API)')
    
  } catch (err: any) {
    console.error('获取分红扩股数据失败:', err)
    error.value = err.message || '网络请求失败'
    performanceMonitor.end('数据获取(错误)')
  } finally {
    loading.value = false
    requestInProgress.value = false
    lastRequestKey.value = ''
    
    // 停止进度条
    stopProgress()
  }
}

const refreshData = () => {
  // 强制刷新，清除缓存
  const cacheKey = getCacheKey(props.symbol, props.market, props.limit)
  cache.delete(cacheKey)
  fetchData()
}

// 监听数据变化，控制折叠状态
watch(data, (newData) => {
  if (newData) {
    // 根据数据情况决定哪些面板展开
    const activeItems: string[] = []
    
    // 如果有最新分红扩股数据，展开最新面板
    if (hasLatestData.value) {
      activeItems.push('latest')
    }
    
    // 如果有分红数据，展开分红面板
    if (hasDividendData.value) {
      activeItems.push('dividends')
    }
    
    // 如果两个面板都没有数据，默认展开第一个面板显示空状态
    if (activeItems.length === 0) {
      activeItems.push('latest')
    }
    
    activeCollapseItems.value = activeItems
  } else {
    // 没有数据时，默认展开第一个面板
    activeCollapseItems.value = ['latest']
  }
}, { immediate: true })

// 监听props变化
watch([() => props.symbol, () => props.market], () => {
  if (props.symbol && props.market) {
    fetchDataDebounced()
  }
}, { immediate: true })

// 生命周期
onMounted(() => {
  if (props.symbol && props.market) {
    fetchDataDebounced()
  }
})
</script>

<style scoped>
.dividends-splits {
  padding: 16px;
}

.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.loading-content {
  text-align: center;
}

.loading-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.loading-text {
  margin: 8px 0;
  color: #666;
}

.error-content {
  text-align: center;
}

.dividends-modules {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 加载状态优化 */
.loading-content {
  text-align: center;
  padding: 40px 20px;
}

.loading-icon {
  font-size: 32px;
  color: #409eff;
  margin-bottom: 16px;
  animation: rotate 2s linear infinite;
}

.loading-text {
  color: #606266;
  font-size: 14px;
  margin-bottom: 20px;
}

.skeleton-loader {
  margin: 20px 0;
}

.loading-progress {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.progress-text {
  font-size: 12px;
  color: #909399;
  font-weight: 500;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 折叠面板样式 */
.dividends-collapse {
  border: none;
  background: transparent;
}

.dividends-collapse-item {
  margin-bottom: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.dividends-collapse-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

.dividends-collapse-item:last-child {
  margin-bottom: 0;
}

/* 折叠面板展开状态的特殊样式 */
.dividends-collapse-item.is-active {
  border-color: #409eff;
  box-shadow: 0 4px 20px rgba(64, 158, 255, 0.15);
}

.dividends-collapse-item.is-active:hover {
  box-shadow: 0 6px 24px rgba(64, 158, 255, 0.2);
}

/* 覆盖Element Plus的默认折叠面板样式 */
.dividends-collapse-item :deep(.el-collapse-item__header) {
  background: #fafbfc;
  border-bottom: 1px solid #f0f2f5;
  padding: 0;
  height: auto;
  line-height: normal;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
}

.dividends-collapse-item :deep(.el-collapse-item__header):hover {
  background: #f0f0f0;
}

.dividends-collapse-item :deep(.el-collapse-item__content) {
  padding: 0;
  background: #ffffff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.dividends-collapse-item :deep(.el-collapse-item__wrap) {
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 折叠箭头样式优化 */
.dividends-collapse-item :deep(.el-collapse-item__arrow) {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: #909399;
  font-size: 16px;
  margin-right: 16px;
}

.dividends-collapse-item.is-active :deep(.el-collapse-item__arrow) {
  color: #409eff;
  transform: rotate(90deg);
}

.dividends-collapse-item :deep(.el-collapse-item__arrow):hover {
  color: #409eff;
}

.collapse-title {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 16px 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #dbeafe;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
  font-weight: 400;
}


/* 禁用状态的样式 */
.dividends-collapse-item.is-disabled :deep(.el-collapse-item__header) {
  opacity: 0.7;
  cursor: not-allowed;
  background: #f8f9fa;
}

.dividends-collapse-item.is-disabled :deep(.el-collapse-item__header):hover {
  background: #f8f9fa;
}

.dividends-collapse-item.is-disabled .header-title {
  color: #c0c4cc;
}

.dividends-collapse-item.is-disabled .header-subtitle {
  color: #d3d4d6;
}

.dividends-collapse-item.is-disabled .header-icon {
  color: #d3d4d6;
  background: #f0f0f0;
}

.dividends-collapse-item.is-disabled :deep(.el-collapse-item__arrow) {
  color: #d3d4d6;
}

/* 内容包装器样式 */
.content-wrapper {
  padding: 0;
}

/* 空状态提示样式 */
.empty-state {
  padding: 40px 20px;
  text-align: center;
  color: #909399;
}

.empty-state-icon {
  font-size: 48px;
  color: #e4e7ed;
  margin-bottom: 16px;
}

.empty-state-text {
  font-size: 14px;
  line-height: 1.5;
}

.empty-state-text p {
  margin: 8px 0;
}

.empty-state-text p:first-child {
  font-weight: 500;
  color: #606266;
}
</style>
