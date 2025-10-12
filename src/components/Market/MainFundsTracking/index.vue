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
        <InstitutionalHoldingsSummary 
          :data="institutionalData"
          :raw-content="rawContent"
          :loading="loading"
          :error="error"
        />

        <!-- 股东户数变化 -->
        <ShareholderCountChanges 
          :data="shareholderData"
          :loading="loading"
          :error="error"
        />

        <!-- 北向资金持股明细 -->
        <NorthboundFundsDetails 
          :data="northboundData"
          :loading="loading"
          :error="error"
        />

        <!-- 机构持股明细 -->
        <InstitutionalHoldingsDetails 
          :data="institutionalData"
          :loading="loading"
          :error="error"
        />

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
import { ref, computed, onMounted, watch } from 'vue'
import { Loading, Clock } from '@element-plus/icons-vue'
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

// 计算属性
const hasData = computed(() => {
  return data.value && (
    data.value.fundsFlow ||
    data.value.institutionalHoldings ||
    data.value.fundsDistribution
  )
})

const institutionalData = computed(() => {
  console.log('institutionalData computed: rawContent.value:', rawContent.value ? '有内容' : '无内容')
  console.log('institutionalData computed: rawContent长度:', rawContent.value?.length || 0)
  
  // 使用解析器解析机构持股汇总数据
  if (!rawContent.value) {
    console.log('institutionalData computed: rawContent为空，返回null')
    return null
  }
  
  try {
    // 检查rawContent是否是JSON格式
    let contentToParse = rawContent.value
    if (rawContent.value.startsWith('{')) {
      console.log('institutionalData computed: rawContent是JSON格式')
      const jsonData = JSON.parse(rawContent.value)
      if (jsonData.items && jsonData.items[0] && jsonData.items[0].content) {
        contentToParse = jsonData.items[0].content
        console.log('institutionalData computed: 从JSON中提取content')
      } else {
        console.log('institutionalData computed: JSON格式不符合预期')
        return null
      }
    }
    
    console.log('institutionalData computed: 开始解析内容，长度:', contentToParse.length)
    // 解析机构持股汇总数据
    const mainFundsData = parseMainFundsTracking(contentToParse)
    console.log('institutionalData computed: parseMainFundsTracking结果:', mainFundsData)
    const result = mainFundsData?.institutionalHoldings || null
    console.log('institutionalData computed: 最终结果:', result)
    return result
  } catch (error) {
    console.error('解析机构持股汇总数据失败:', error)
    return null
  }
})
const shareholderData = computed(() => {
  // 使用解析器解析股东户数变化数据
  if (!rawContent.value) {
    return null
  }
  
  try {
    // 检查rawContent是否是JSON格式
    let contentToParse = rawContent.value
    if (rawContent.value.startsWith('{')) {
      const jsonData = JSON.parse(rawContent.value)
      if (jsonData.items && jsonData.items[0] && jsonData.items[0].content) {
        contentToParse = jsonData.items[0].content
      } else {
        return null
      }
    }
    
    const result = parseShareholderChanges(contentToParse)
    return result
  } catch (error) {
    console.error('解析股东户数变化数据失败:', error)
    return null
  }
})

const northboundData = computed(() => {
  // 使用解析器解析北向资金持股明细数据
  if (!rawContent.value) {
    return null
  }
  
  try {
    // 检查rawContent是否是JSON格式
    let contentToParse = rawContent.value
    if (rawContent.value.startsWith('{')) {
      const jsonData = JSON.parse(rawContent.value)
      if (jsonData.items && jsonData.items[0] && jsonData.items[0].content) {
        contentToParse = jsonData.items[0].content
      } else {
        return null
      }
    }
    
    // 解析北向资金持股明细数据
    const mainFundsData = parseMainFundsTracking(contentToParse)
    return mainFundsData?.northboundFunds || null
  } catch (error) {
    console.error('解析北向资金持股明细数据失败:', error)
    return null
  }
})

const updateTime = computed(() => data.value?.updateTime)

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
    console.log('fetchData: API响应:', response)
    console.log('fetchData: response.data:', response.data)
    
    if (response.data && response.data.content) {
      console.log('fetchData: 使用response.data.content')
      rawContent.value = response.data.content
      data.value = parseMainFundsTracking(rawContent.value)
    } else if (response.data && typeof response.data === 'string') {
      console.log('fetchData: 使用response.data作为字符串')
      // 如果data直接是字符串内容
      rawContent.value = response.data
      data.value = parseMainFundsTracking(rawContent.value)
    } else if (response.data && response.data.data && response.data.data.content) {
      console.log('fetchData: 使用嵌套的response.data.data.content')
      // 如果数据结构是嵌套的 { data: { data: { content: ... } } }
      rawContent.value = response.data.data.content
      data.value = parseMainFundsTracking(rawContent.value)
    } else if (response.data && response.data.items && response.data.items.length > 0) {
      console.log('fetchData: 使用response.data.items[0]')
      // 如果数据结构是 { items: [{ content: ... }] }
      const firstItem = response.data.items[0]
      console.log('fetchData: firstItem:', firstItem)
      if (firstItem && firstItem.content) {
        console.log('fetchData: 使用firstItem.content')
        rawContent.value = firstItem.content
        data.value = parseMainFundsTracking(rawContent.value)
      } else if (firstItem && typeof firstItem === 'string') {
        console.log('fetchData: 使用firstItem作为字符串')
        rawContent.value = firstItem
        data.value = parseMainFundsTracking(rawContent.value)
      } else {
        console.warn('items[0]格式不符合预期:', firstItem)
        error.value = '数据格式不符合预期'
      }
    } else {
      console.warn('API返回数据格式不符合预期')
      error.value = 'API返回数据格式不符合预期'
    }
    
    console.log('fetchData: 最终rawContent长度:', rawContent.value?.length || 0)
    console.log('fetchData: 最终data:', data.value)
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

// 监听props变化
watch([() => props.symbol, () => props.market], () => {
  if (props.symbol && props.market) {
    fetchData()
  }
}, { immediate: true })

// 生命周期
onMounted(() => {
  if (props.symbol && props.market) {
    fetchData()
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
  gap: 16px;
}

.funds-section {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
}

.section-header {
  background: #f5f7fa;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 18px;
  color: #409eff;
}

.header-content {
  display: flex;
  flex-direction: column;
}

.header-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
}

.section-content {
  padding: 16px;
}

.funds-flow-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.flow-item {
  text-align: center;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
}

.flow-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.flow-value {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.flow-value.positive {
  color: #67c23a;
}

.flow-value.negative {
  color: #f56c6c;
}

.flow-ratio {
  font-size: 12px;
  color: #909399;
}

.institutional-summary {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 6px;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.summary-label {
  font-size: 14px;
  color: #606266;
}

.summary-value {
  font-size: 14px;
  font-weight: 600;
}

.summary-value.positive {
  color: #67c23a;
}

.summary-value.negative {
  color: #f56c6c;
}

.institutional-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.institutional-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.institution-name {
  font-weight: 600;
  color: #303133;
}

.institution-details {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #606266;
}

.institution-details .positive {
  color: #67c23a;
}

.institution-details .negative {
  color: #f56c6c;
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
