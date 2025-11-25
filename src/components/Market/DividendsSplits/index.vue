<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { getApiService, API_SERVICE_KEYS } from '@/core'
import type { DividendsSplitsData } from '@/modules/market/parsers/dividendsSplitsParser'
import { performanceMonitor } from '@/utils/performanceUtils'
import { Coin, Collection } from '@element-plus/icons-vue'
import LatestDividendsSplits from './LatestDividendsSplits.vue'
import Dividends from './Dividends.vue'

// 使用动态导入获取解析函数，避免直接依赖
let parseDividendsSplits: any = null

// 初始化解析函数（通过动态导入，避免直接依赖）
onMounted(async () => {
  const dividendsSplitsParserModule = await import('@/modules/market/parsers/dividendsSplitsParser').catch(() => null)
  if (dividendsSplitsParserModule) {
    parseDividendsSplits = dividendsSplitsParserModule.parseDividendsSplits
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

// 缓存 - 使用正确的类型
const cache = new Map<string, { data: DividendsSplitsData | null, rawContent: string, timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存

// 请求状态管理
const requestInProgress = ref(false)
const lastRequestKey = ref('')

// 进度条
const loadingProgress = ref(0)
let progressInterval: number | null = null

// 开始进度条动画
const startProgress = () => {
  loadingProgress.value = 0
  if (progressInterval) {
    clearInterval(progressInterval)
  }
  progressInterval = window.setInterval(() => {
    // 模拟加载进度，但不超过90%
    if (loadingProgress.value < 90) {
      loadingProgress.value += Math.random() * 5
    }
  }, 100) as any
}

// 停止进度条
const stopProgress = () => {
  if (progressInterval) {
    clearInterval(progressInterval)
    progressInterval = null
  }
  loadingProgress.value = 100
  // 短暂延迟后重置为0，提供视觉反馈
  setTimeout(() => {
    if (!loading.value) {
      loadingProgress.value = 0
    }
  }, 300)
}

// 计算属性
// const hasData = computed(() => {
//   return !!data.value && (
//     data.value.potentialBonusAbility || 
//     data.value.potentialDividendAbility || 
//     data.value.potentialRightsIssueAbility ||
//     (data.value.dividendHistory && data.value.dividendHistory.length > 0)
//   )
// })

const hasLatestData = computed(() => {
  return !!data.value && (
    data.value.potentialBonusAbility || 
    data.value.potentialDividendAbility || 
    data.value.potentialRightsIssueAbility
  )
})

const hasDividendData = computed(() => {
  return !!data.value && data.value.dividendHistory && data.value.dividendHistory.length > 0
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

// 优化的数据解析函数
const parseDataOptimized = async (content: string) => {
  try {
    // 使用 nextTick 确保在下一个事件循环中执行
    await nextTick()
    
    // 解析数据
    if (typeof parseDividendsSplits === 'function') {
      const parsed = parseDividendsSplits(content)
      data.value = parsed
      return parsed
    } else {
      throw new Error('分红扩股数据解析函数未初始化')
    }
  } catch (error) {
    data.value = null
    throw error
  }
}

// 防抖的数据获取函数
const fetchDataDebounced = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  
  debounceTimer = setTimeout(() => {
    fetchData()
  }, 300) as any // 300ms 防抖
}

// 获取数据
const fetchData = async () => {
  performanceMonitor.startTimer('dividendsSplitsFetch')
  
  if (!props.symbol || !props.market) {
    error.value = '缺少必要的参数'
    performanceMonitor.endTimer('dividendsSplitsFetch')
    performanceMonitor.recordDataFetch(performanceMonitor.endTimer('dividendsSplitsFetch'))
    return
  }
  
  const cacheKey = getCacheKey(props.symbol, props.market, props.limit)
  
  // 检查缓存
  const cached = getCachedData(cacheKey)
  if (cached) {
    data.value = cached.data
    rawContent.value = cached.rawContent
    performanceMonitor.endTimer('dividendsSplitsFetch')
    performanceMonitor.recordDataFetch(performanceMonitor.endTimer('dividendsSplitsFetch'))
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
    
    // MarketApiService返回的是response.data，所以需要访问response.data
    // 实际数据格式: { symbol: "000001", market: "SZ", count: 1, items: [...] }
    if (response?.data && response.data.items && Array.isArray(response.data.items) && response.data.items.length > 0) {
      const firstItem = response.data.items[0]
      
      if (firstItem && typeof firstItem === 'object' && 'content' in firstItem) {
        // 处理content字段，即使为空字符串也是有效的情况
        contentToParse = firstItem.content || ''
      } else if (firstItem && typeof firstItem === 'string') {
        contentToParse = firstItem
      } else {
        error.value = '数据格式不符合预期'
        return
      }
    } else if (response?.data && typeof response.data === 'object' && 'content' in response.data) {
      // 直接内容格式，content可能为空字符串
      contentToParse = response.data.content || ''
    } else if (response?.data && typeof response.data === 'string') {
      // 字符串格式
      contentToParse = response.data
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
    
    const fetchTime = performanceMonitor.endTimer('dividendsSplitsFetch')
    performanceMonitor.recordDataFetch(fetchTime)
    
  } catch (err: any) {
    console.error('获取分红扩股数据失败:', err)
    error.value = err.message || '网络请求失败'
    performanceMonitor.endTimer('dividendsSplitsFetch')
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

<template>
  <div class="dividends-splits-container">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="3" animated />
    </div>
    
    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <el-alert :title="error" type="error" show-icon />
      <div class="error-actions">
        <el-button type="primary" size="small" @click="refreshData">
          重新加载
        </el-button>
      </div>
    </div>
    
    <!-- 数据展示 -->
    <div v-else-if="data" class="data-container">
      <!-- 折叠面板 -->
      <el-collapse v-model="activeCollapseItems" accordion>
        <!-- 最新分红扩股 -->
        <el-collapse-item name="latest">
          <template #title>
            <div class="collapse-header">
              <el-icon><Coin /></el-icon>
              <span class="header-text">最新分红扩股</span>
              <el-tag v-if="hasLatestData" type="success" size="small" effect="dark">有数据</el-tag>
              <el-tag v-else type="info" size="small" effect="dark">无数据</el-tag>
            </div>
          </template>
          <LatestDividendsSplits :data="data" />
        </el-collapse-item>
        
        <!-- 分红历史 -->
        <el-collapse-item name="dividends">
          <template #title>
            <div class="collapse-header">
              <el-icon><Collection /></el-icon>
              <span class="header-text">分红历史</span>
              <el-tag v-if="hasDividendData" type="success" size="small" effect="dark">有数据</el-tag>
              <el-tag v-else type="info" size="small" effect="dark">无数据</el-tag>
            </div>
          </template>
          <Dividends 
            :dividend-history="data.dividendHistory || []" 
            :dividend-summary="dividendSummary"
          />
        </el-collapse-item>
      </el-collapse>
    </div>
    
    <!-- 空状态 -->
    <div v-else class="empty-container">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<style scoped>
.dividends-splits-container {
  background: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.loading-container,
.error-container,
.empty-container {
  padding: 20px;
  text-align: center;
}

.error-actions {
  margin-top: 16px;
}

.data-container {
  padding: 0;
}

.collapse-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.collapse-header .el-icon {
  font-size: 18px;
  color: #409eff;
}

.header-text {
  flex: 1;
}

.collapse-header .el-tag {
  margin-left: 8px;
}
</style>