<template>
  <el-card class="latest-tips-card">
    <template #header>
      <div class="card-header">
        <span>{{ etfName || etfInfo.etfOverview.etfName || 'ETF信息' }}</span>
        <div>
          <el-tag size="small" v-if="symbol">{{ symbol }} · {{ market }}</el-tag>
          <el-button size="small" type="primary" @click="refresh" :loading="loading" style="margin-left:8px;">刷新</el-button>
        </div>
      </div>
    </template>
    <el-tabs v-model="activeTab" class="latest-tips-tabs" @tab-change="handleTabChange">
      <!-- 基金概况 Tab -->
      <el-tab-pane label="基金概况" name="fundOverview">
        <div class="fund-overview-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <template v-else>
            <div v-if="!symbol" class="center">
              <el-empty description="请选择ETF代码" />
            </div>
            <div v-else class="fund-overview-modules">
              <!-- 基金概况 -->
              <EtfOverviewSection :etf-overview="etfInfo.etfOverview" />
              
              <!-- 申购与赎回 -->
              <SubscriptionRedemptionSection :subscription-redemption="etfInfo.subscriptionRedemption" />
            </div>
          </template>
        </div>
      </el-tab-pane>

    </el-tabs>
  </el-card>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { debounce } from 'lodash-es'
import { EtfInfoApiService } from '@/modules/etf/etfApiService'
import { parseEtfInfo, type ParsedEtfInfo } from '@/modules/etf/etfInfoParser'
import EtfOverviewSection from './EtfOverviewSection.vue'
import SubscriptionRedemptionSection from './SubscriptionRedemptionSection.vue'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  etfName?: string
}>()

// 缓存ETF信息
const etfInfoCache = new Map<string, ParsedEtfInfo>()

const activeTab = ref('fundOverview')
const loading = ref(false)
const etfInfo = ref<ParsedEtfInfo>({
  etfOverview: {},
  fundManagerInfo: {},
  indexInfo: {},
  subscriptionRedemption: {}
})

// 防抖函数，避免频繁请求
const debouncedFetchEtfInfo = debounce(async (symbol: string, market: 'SH' | 'SZ') => {
  await fetchEtfInfo(symbol, market)
}, 300)

// 获取ETF信息
const fetchEtfInfo = async (symbol: string, market: 'SH' | 'SZ') => {
  const cacheKey = `${symbol}-${market}`
  
  // 检查缓存
  if (etfInfoCache.has(cacheKey)) {
    etfInfo.value = etfInfoCache.get(cacheKey)!
    return
  }

  if (!symbol || !market) {
    return
  }

  try {
    loading.value = true
    const response = await EtfInfoApiService.getEtfInfo({ symbol, market })
    
    // 检查实际的API响应格式
    const apiResponse: any = response
    if (apiResponse && typeof apiResponse === 'object') {
      // 处理不同的响应结构
      let content: string = ''
      
      // 结构1: response.data.info.content
      if (apiResponse.data && apiResponse.data.info && apiResponse.data.info.content) {
        content = apiResponse.data.info.content
      }
      // 结构2: response.data.data.info.content
      else if (apiResponse.data && apiResponse.data.data && apiResponse.data.data.info && apiResponse.data.data.info.content) {
        content = apiResponse.data.data.info.content
      }
      // 结构3: response.info.content
      else if (apiResponse.info && apiResponse.info.content) {
        content = apiResponse.info.content
      }
      // 结构4: response.data 是字符串
      else if (apiResponse.data && typeof apiResponse.data === 'string') {
        content = apiResponse.data
      }
      // 结构5: response.data.data 是字符串
      else if (apiResponse.data && apiResponse.data.data && typeof apiResponse.data.data === 'string') {
        content = apiResponse.data.data
      }
      // 结构6: response 本身是字符串
      else if (typeof apiResponse === 'string') {
        content = apiResponse
      }
      
      if (content && content.trim()) {
        const parsedInfo = parseEtfInfo(content)
        etfInfo.value = parsedInfo
        
        // 缓存结果，5分钟有效期
        etfInfoCache.set(cacheKey, parsedInfo)
        setTimeout(() => {
          etfInfoCache.delete(cacheKey)
        }, 5 * 60 * 1000)
      } else {
        console.warn('未找到ETF信息内容')
        etfInfo.value = {
          etfOverview: {},
          fundManagerInfo: {},
          indexInfo: {},
          subscriptionRedemption: {}
        }
      }
    } else {
      console.warn('API响应格式不正确:', apiResponse)
      etfInfo.value = {
        etfOverview: {},
        fundManagerInfo: {},
        indexInfo: {},
        subscriptionRedemption: {}
      }
    }
  } catch (error) {
    // 获取ETF信息失败，使用空数据
    console.error('获取ETF信息失败:', error)
    etfInfo.value = {
      etfOverview: {},
      fundManagerInfo: {},
      indexInfo: {},
      subscriptionRedemption: {}
    }
  } finally {
    loading.value = false
  }
}

// 刷新数据
const refresh = () => {
  if (props.symbol && props.market && (props.market === 'SH' || props.market === 'SZ')) {
    // 清除缓存
    const cacheKey = `${props.symbol}-${props.market}`
    etfInfoCache.delete(cacheKey)
    
    debouncedFetchEtfInfo(props.symbol, props.market)
  }
}

// 处理Tab切换
const handleTabChange = (tabName: string) => {
  if (props.symbol && props.market && (props.market === 'SH' || props.market === 'SZ')) {
    // 切换Tab时不需要重新获取数据，因为数据已经在缓存中
    // 如果需要，可以在这里添加特定Tab的数据获取逻辑
  }
}

// 监听 props 变化并获取数据
watch(() => [props.symbol, props.market], ([newSymbol, newMarket]) => {
  if (newSymbol && newMarket && (newMarket === 'SH' || newMarket === 'SZ')) {
    // 获取ETF信息
    debouncedFetchEtfInfo(newSymbol, newMarket)
  }
}, { immediate: true })
</script>

<style scoped>
.latest-tips-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.latest-tips-tabs {
  min-height: 400px;
}

.fund-overview-content,
.tips-content {
  padding: 20px;
  min-height: 300px;
}

.center {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.fund-overview-modules,
.tips-modules {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tip-content {
  padding: 16px 0;
}

.tip-meta {
  margin-top: 12px;
  display: flex;
  gap: 8px;
  align-items: center;
}

.no-data {
  padding: 40px 0;
  text-align: center;
}
</style>
