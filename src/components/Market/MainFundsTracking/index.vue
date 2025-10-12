<template>
  <div class="main-funds-tracking">
    <div v-if="!symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center">
        <div class="loading-content">
          <el-icon class="loading-icon"><Loading /></el-icon>
          <p class="loading-text">正在加载主力追踪数据...</p>
          <el-skeleton :rows="3" animated />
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
        <el-empty description="暂无主力追踪数据" />
      </div>

      <div v-else class="funds-modules">
        <!-- 机构持股汇总 -->
        <div class="funds-section" v-if="institutionalData">
          <div class="section-header" @click="toggleCollapse('institutionalSummary')">
            <div class="header-left">
              <el-icon class="header-icon"><OfficeBuilding /></el-icon>
              <div class="header-content">
                <h3 class="header-title">机构持股汇总</h3>
                <span class="header-subtitle">Institutional Holdings Summary</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': collapsedComponents.institutionalSummary }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!collapsedComponents.institutionalSummary" class="section-content">
            <InstitutionalHoldingsSummary 
              :data="institutionalData"
              :raw-content="rawContent"
              :loading="loading"
              :error="error"
            />
          </div>
        </div>

        <!-- 股东户数变化 -->
        <div class="funds-section" v-if="shareholderData">
          <div class="section-header" @click="toggleCollapse('shareholderChanges')">
            <div class="header-left">
              <el-icon class="header-icon"><User /></el-icon>
              <div class="header-content">
                <h3 class="header-title">股东户数变化</h3>
                <span class="header-subtitle">Shareholder Count Changes</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': collapsedComponents.shareholderChanges }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!collapsedComponents.shareholderChanges" class="section-content">
            <ShareholderCountChanges 
              :data="shareholderData"
              :loading="loading"
              :error="error"
            />
          </div>
        </div>

        <!-- 北向资金持股明细 -->
        <div class="funds-section" v-if="northboundData">
          <div class="section-header" @click="toggleCollapse('northboundFunds')">
            <div class="header-left">
              <el-icon class="header-icon"><TrendCharts /></el-icon>
              <div class="header-content">
                <h3 class="header-title">北向资金持股明细</h3>
                <span class="header-subtitle">Northbound Funds Details</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': collapsedComponents.northboundFunds }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!collapsedComponents.northboundFunds" class="section-content">
            <NorthboundFundsDetails 
              :data="northboundData"
              :loading="loading"
              :error="error"
            />
          </div>
        </div>

        <!-- 机构持股明细 -->
        <div class="funds-section" v-if="institutionalData">
          <div class="section-header" @click="toggleCollapse('institutionalDetails')">
            <div class="header-left">
              <el-icon class="header-icon"><PieChart /></el-icon>
              <div class="header-content">
                <h3 class="header-title">机构持股明细</h3>
                <span class="header-subtitle">Institutional Holdings Details</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': collapsedComponents.institutionalDetails }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!collapsedComponents.institutionalDetails" class="section-content">
            <InstitutionalHoldingsDetails 
              :data="institutionalData"
              :loading="loading"
              :error="error"
            />
          </div>
        </div>

        <!-- 数据更新时间 -->
        <div class="update-time" v-if="updateTime">
          <el-icon><Clock /></el-icon>
          <span>数据更新时间：{{ updateTime }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { Loading, Clock, ArrowDown, OfficeBuilding, User, TrendCharts, PieChart } from '@element-plus/icons-vue'
import { marketApi } from '../../../modules/market/marketApi'
import { parseMainFundsTracking, parseShareholderChanges } from '../../../modules/market/parsers/mainFundsTrackingParser'
import type { MainFundsTrackingData } from '../../../modules/market/types/mainFundsTrackingTypes'

// 导入子组件
import InstitutionalHoldingsSummary from './InstitutionalHoldingsSummary.vue'
import ShareholderCountChanges from './ShareholderCountChanges.vue'
import NorthboundFundsDetails from './NorthboundFundsDetails.vue'
import InstitutionalHoldingsDetails from './InstitutionalHoldingsDetails.vue'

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
const data = ref<MainFundsTrackingData | null>(null)
const rawContent = ref('')
const parsedData = ref<MainFundsTrackingData | null>(null)

// 防抖定时器
let debounceTimer: number | null = null

// 折叠状态管理
const collapsedComponents = ref({
  institutionalSummary: false,
  shareholderChanges: false,
  northboundFunds: false,
  institutionalDetails: false
})

// 计算属性 - 使用缓存避免重复计算
const hasData = computed(() => {
  return parsedData.value && (
    parsedData.value.fundsFlow ||
    parsedData.value.institutionalHoldings ||
    parsedData.value.fundsDistribution
  )
})

const institutionalData = computed(() => {
  const data = parsedData.value?.institutionalHoldings
  if (!data) return null
  
  // 检查是否有有效数据
  const hasValidData = (
    data.totalInstitutionalRatio ||
    data.institutionalTrend ||
    data.summaryData ||
    (data.institutions && data.institutions.length > 0)
  )
  
  return hasValidData ? data : null
})

const shareholderData = computed(() => {
  if (!rawContent.value) {
    return null
  }
  
  try {
    const contentToParse = parseContent(rawContent.value)
    const data = parseShareholderChanges(contentToParse)
    
    // 检查是否有有效数据
    const hasValidData = (
      data?.latestCount ||
      data?.latestChange ||
      (data?.changes && data.changes.length > 0) ||
      data?.summaryData
    )
    
    return hasValidData ? data : null
  } catch (error) {
    console.error('解析股东户数变化数据失败:', error)
    return null
  }
})

const northboundData = computed(() => {
  const data = parsedData.value?.northboundFunds
  if (!data) return null
  
  // 检查是否有有效数据
  const hasValidData = (
    (data.funds && data.funds.length > 0) ||
    data.summaryData ||
    data.totalShares ||
    data.totalRatio
  )
  
  return hasValidData ? data : null
})

const updateTime = computed(() => parsedData.value?.updateTime)

// 通用数据解析函数
const parseContent = (content: string): string => {
  if (content.startsWith('{')) {
    const jsonData = JSON.parse(content)
    if (jsonData.items && jsonData.items[0] && jsonData.items[0].content) {
      return jsonData.items[0].content
    }
  }
  return content
}

// 优化的数据解析函数
const parseDataOptimized = async (content: string) => {
  try {
    // 使用 nextTick 确保在下一个事件循环中执行
    await nextTick()
    
    // 解析数据
    const parsed = parseMainFundsTracking(content)
    parsedData.value = parsed
    
    return parsed
  } catch (error) {
    console.error('解析主力追踪数据失败:', error)
    parsedData.value = null
    return null
  }
}

// 防抖的数据获取函数
const fetchDataDebounced = async () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  
  debounceTimer = setTimeout(async () => {
    await fetchData()
  }, 300) // 300ms 防抖
}

// 方法
const fetchData = async () => {
  if (!props.symbol || !props.market) {
    error.value = '缺少必要的参数'
    return
  }

  loading.value = true
  error.value = ''

  try {
    // 使用真实API获取数据
    const response = await marketApi.getMainFundsTracking(props.symbol, props.market, props.limit)
    
    let contentToParse = ''
    
    if (response.data && response.data.content) {
      contentToParse = response.data.content
    } else if (response.data && typeof response.data === 'string') {
      contentToParse = response.data
    } else if (response.data && response.data.data && response.data.data.content) {
      contentToParse = response.data.data.content
    } else if (response.data && response.data.items && response.data.items.length > 0) {
      const firstItem = response.data.items[0]
      if (firstItem && firstItem.content) {
        contentToParse = firstItem.content
      } else if (firstItem && typeof firstItem === 'string') {
        contentToParse = firstItem
      } else {
        error.value = '数据格式不符合预期'
        return
      }
    } else {
      error.value = 'API返回数据格式不符合预期'
      return
    }
    
    rawContent.value = contentToParse
    data.value = await parseDataOptimized(contentToParse)
  } catch (err: any) {
    console.error('获取主力追踪数据失败:', err)
    error.value = err.message || '网络请求失败'
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  fetchData()
}

// 折叠控制方法
const toggleCollapse = (componentName: keyof typeof collapsedComponents.value) => {
  collapsedComponents.value[componentName] = !collapsedComponents.value[componentName]
}

// 监听数据变化，自动管理折叠状态
watch([institutionalData, shareholderData, northboundData], () => {
  // 当数据加载完成后，根据数据状态自动管理折叠
  if (!loading.value) {
    // 机构持股相关组件 - 有数据时展开，无数据时不显示（由v-if控制）
    if (institutionalData.value) {
      collapsedComponents.value.institutionalSummary = false
      collapsedComponents.value.institutionalDetails = false
    }
    
    // 股东户数变化组件 - 有数据时展开，无数据时不显示（由v-if控制）
    if (shareholderData.value) {
      collapsedComponents.value.shareholderChanges = false
    }
    
    // 北向资金持股明细组件 - 有数据时展开，无数据时不显示（由v-if控制）
    if (northboundData.value) {
      collapsedComponents.value.northboundFunds = false
    }
  }
}, { immediate: true })

// 监听props变化 - 使用防抖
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
.main-funds-tracking {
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

.funds-modules {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 主力追踪模块样式 */
.funds-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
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

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.3s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.section-content {
  padding: 0;
}


.update-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #909399;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

</style>
