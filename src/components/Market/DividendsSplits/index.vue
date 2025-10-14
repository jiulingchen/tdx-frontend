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
        <LatestDividendsSplits :data="data" />

        <!-- 分红组件 -->
        <el-collapse v-model="activeCollapseItems" class="dividends-collapse">
          <el-collapse-item 
            name="dividends" 
            :disabled="!hasDividendData"
            class="dividends-collapse-item"
          >
            <template #title>
              <div class="collapse-title">
                <span class="title-text">分红</span>
                <el-tag 
                  v-if="hasDividendData" 
                  type="info" 
                  size="small"
                  class="data-count-tag"
                >
                  {{ data?.dividendHistory?.length || 0 }} 次分红
                </el-tag>
                <el-tag 
                  v-else 
                  type="info" 
                  size="small"
                  class="empty-tag"
                >
                  暂无数据
                </el-tag>
              </div>
            </template>
            <Dividends 
              :dividend-history="data?.dividendHistory || []"
              :dividend-summary="dividendSummary"
            />
          </el-collapse-item>

          <!-- 送转股历史 -->
          <el-collapse-item 
            v-if="data?.bonusHistory && data.bonusHistory.length > 0"
            name="bonus" 
            class="bonus-collapse-item"
          >
            <template #title>
              <div class="collapse-title">
                <span class="title-text">送转股历史</span>
                <el-tag type="success" size="small" class="data-count-tag">
                  {{ data.bonusHistory.length }} 次送转股
                </el-tag>
              </div>
            </template>
            <BonusHistory :bonus-history="data.bonusHistory" />
          </el-collapse-item>

          <!-- 配股历史 -->
          <el-collapse-item 
            v-if="data?.rightsIssueHistory && data.rightsIssueHistory.length > 0"
            name="rights" 
            class="rights-collapse-item"
          >
            <template #title>
              <div class="collapse-title">
                <span class="title-text">配股历史</span>
                <el-tag type="warning" size="small" class="data-count-tag">
                  {{ data.rightsIssueHistory.length }} 次配股
                </el-tag>
              </div>
            </template>
            <RightsIssueHistory :rights-issue-history="data.rightsIssueHistory" />
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import { MarketApiService } from '@/modules/market/marketApiService'
import { parseDividendsSplits, type DividendsSplitsData } from '@/modules/market/parsers/dividendsSplitsParser'
import LatestDividendsSplits from './LatestDividendsSplits.vue'
import Dividends from './Dividends.vue'
import BonusHistory from './BonusHistory.vue'
import RightsIssueHistory from './RightsIssueHistory.vue'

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

// 折叠面板状态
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

// 计算属性
const hasData = computed(() => {
  if (!data.value) return false
  
  // 检查是否有任何有效数据
  return (
    (data.value.dividendHistory && data.value.dividendHistory.length > 0) ||
    (data.value.bonusHistory && data.value.bonusHistory.length > 0) ||
    (data.value.rightsIssueHistory && data.value.rightsIssueHistory.length > 0) ||
    data.value.dividendCount > 0 ||
    data.value.bonusCount > 0 ||
    data.value.rightsIssueCount > 0 ||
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
    
    // 如果耗时超过1秒，发出警告
    if (duration > 1000) {
      console.warn(`[性能警告] ${label} 耗时过长: ${duration.toFixed(2)}ms`)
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
        rightsIssueCount: 0,
        rightsIssueTotalAmount: '',
        additionalIssueCount: 0,
        additionalIssueTotalAmount: '',
        dividendHistory: [],
        bonusHistory: [],
        rightsIssueHistory: []
      }
      performanceMonitor.end('数据解析(空数据)')
      return data.value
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
      rightsIssueCount: 0,
      rightsIssueTotalAmount: '',
      additionalIssueCount: 0,
      additionalIssueTotalAmount: '',
      dividendHistory: [],
      bonusHistory: [],
      rightsIssueHistory: []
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
    const response = await MarketApiService.dividendsSplits.getDividendsSplits({
      symbol: props.symbol,
      market: props.market,
      limit: props.limit
    })
    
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
        console.error('第一个item格式不符合预期:', firstItem)
        error.value = '数据格式不符合预期'
        return
      }
    } else if (response && response.content !== undefined) {
      // 直接内容格式，content可能为空字符串
      contentToParse = response.content || ''
    } else if (response && typeof response === 'string') {
      // 字符串格式
      contentToParse = response
    } else {
      console.error('响应格式不符合预期:', response)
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
        rightsIssueCount: 0,
        rightsIssueTotalAmount: '',
        additionalIssueCount: 0,
        additionalIssueTotalAmount: '',
        dividendHistory: [],
        bonusHistory: [],
        rightsIssueHistory: []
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
    
    // 如果有分红数据，展开分红面板
    if (hasDividendData.value) {
      activeItems.push('dividends')
    }
    
    // 如果有送转股数据，展开送转股面板
    if (newData.bonusHistory && newData.bonusHistory.length > 0) {
      activeItems.push('bonus')
    }
    
    // 如果有配股数据，展开配股面板
    if (newData.rightsIssueHistory && newData.rightsIssueHistory.length > 0) {
      activeItems.push('rights')
    }
    
    activeCollapseItems.value = activeItems
  } else {
    // 没有数据时，所有面板都折叠
    activeCollapseItems.value = []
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

.dividends-collapse-item,
.bonus-collapse-item,
.rights-collapse-item {
  margin-bottom: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
}

.dividends-collapse-item:last-child,
.bonus-collapse-item:last-child,
.rights-collapse-item:last-child {
  margin-bottom: 0;
}

.collapse-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 16px;
}

.title-text {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.data-count-tag {
  font-weight: 500;
}

.empty-tag {
  color: #909399;
  background-color: #f5f7fa;
  border-color: #e4e7ed;
}

/* 禁用状态的样式 */
.dividends-collapse-item.is-disabled .collapse-title {
  opacity: 0.6;
}

.dividends-collapse-item.is-disabled .title-text {
  color: #c0c4cc;
}

.dividends-collapse-item.is-disabled .empty-tag {
  background-color: #f5f7fa;
  color: #c0c4cc;
  border-color: #e4e7ed;
}
</style>
