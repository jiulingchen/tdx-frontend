<template>
  <el-card class="latest-tips-card">
    <template #header>
      <div class="card-header">
        <span>{{ bondName || bondInfo.bondOverview.bondName || '可转债信息' }}</span>
        <div>
          <el-tag size="small" v-if="symbol">{{ symbol }} · {{ market }}</el-tag>
          <el-button size="small" type="primary" @click="refresh" :loading="loading" style="margin-left:8px;">刷新</el-button>
        </div>
      </div>
    </template>
    <el-tabs v-model="activeTab" class="latest-tips-tabs" @tab-change="handleTabChange">
      <!-- 1. 债券概况 Tab -->
      <el-tab-pane label="债券概况" name="bondOverview">
        <div class="bond-overview-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <template v-else>
            <div v-if="!symbol" class="center">
              <el-empty description="请选择可转债代码" />
            </div>
            <div v-else class="bond-overview-modules">
              <!-- 转债概况 -->
              <BondOverviewSection :bond-overview="bondInfo.bondOverview" />
              <div v-if="Object.keys(bondInfo.bondOverview).length === 0">
                暂无转债概况数据
              </div>
              
              <!-- 发行人基本资料 -->
              <IssuerInfoSection :issuer-info="bondInfo.issuerInfo" />
              
              <!-- 相同发行人 -->
              <SameIssuerSection :same-issuer="bondInfo.sameIssuer" />
            </div>
          </template>
        </div>
      </el-tab-pane>

    </el-tabs>
  </el-card>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { debounce } from 'lodash-es'
import { CbApiService } from '@/modules/cb/cbApiService'
import { parseBondInfo, type BondInfo } from '@/modules/cb/cbInfoParser'
import BondOverviewSection from './BondOverviewSection.vue'
import IssuerInfoSection from './IssuerInfoSection.vue'
import SameIssuerSection from './SameIssuerSection.vue'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  bondName?: string
}>()

// 缓存债券信息
const bondInfoCache = new Map<string, BondInfo>()

const activeTab = ref('bondOverview')
const activeCollapseItems = ref<number[]>([])
const loading = ref(false)
const bondInfo = ref<BondInfo>({
  bondOverview: {},
  issuerInfo: {},
  sameIssuer: {}
})

// 防抖函数，避免频繁请求
const debouncedFetchBondInfo = debounce(async (symbol: string, market: 'SH' | 'SZ') => {
  await fetchBondInfo(symbol, market)
}, 300)

// 获取债券概况信息
const fetchBondInfo = async (symbol: string, market: 'SH' | 'SZ') => {
  const cacheKey = `${symbol}-${market}`
  
  // 检查缓存
  if (bondInfoCache.has(cacheKey)) {
    bondInfo.value = bondInfoCache.get(cacheKey)!
    return
  }

  if (!symbol || !market) {
    return
  }

  try {
    loading.value = true
    const response = await CbApiService.info.getCbInfo({ symbol, market })
    
    // 检查实际的API响应格式
    const apiResponse: any = response
    if (apiResponse && typeof apiResponse === 'object' && apiResponse.info && apiResponse.info.content) {
      if (apiResponse.info.content.length > 0) {
        const parsedInfo = parseBondInfo(apiResponse.info.content)
        bondInfo.value = parsedInfo
        
        // 缓存结果，5分钟有效期
        bondInfoCache.set(cacheKey, parsedInfo)
        setTimeout(() => {
          bondInfoCache.delete(cacheKey)
        }, 5 * 60 * 1000)
      } else {
        bondInfo.value = {
          bondOverview: {},
          issuerInfo: {},
          sameIssuer: {}
        }
      }
    } else if (apiResponse && typeof apiResponse === 'object' && apiResponse.success && apiResponse.data && apiResponse.data.info && apiResponse.data.info.content) {
      if (apiResponse.data.info.content.length > 0) {
        const parsedInfo = parseBondInfo(apiResponse.data.info.content)
        bondInfo.value = parsedInfo
        
        // 缓存结果，5分钟有效期
        bondInfoCache.set(cacheKey, parsedInfo)
        setTimeout(() => {
          bondInfoCache.delete(cacheKey)
        }, 5 * 60 * 1000)
      } else {
        bondInfo.value = {
          bondOverview: {},
          issuerInfo: {},
          sameIssuer: {}
        }
      }
    } else {
      bondInfo.value = {
        bondOverview: {},
        issuerInfo: {},
        sameIssuer: {}
      }
    }
  } catch (error) {
    // 获取债券概况信息失败，使用空数据
    bondInfo.value = {
      bondOverview: {},
      issuerInfo: {},
      sameIssuer: {}
    }
  } finally {
    loading.value = false
  }
}

// 模拟数据获取函数
const fetchTipsData = async (symbol: string, market: 'SH' | 'SZ') => {
  // 这里应该调用实际的 API 获取数据
  // 暂时使用模拟数据
  if (symbol && market) {
    // 空实现，因为已删除所有提示Tab
  }
}

// 刷新数据
const refresh = () => {
  if (props.symbol && props.market && (props.market === 'SH' || props.market === 'SZ')) {
    if (activeTab.value === 'bondOverview') {
      debouncedFetchBondInfo(props.symbol, props.market)
    } else {
      fetchTipsData(props.symbol, props.market)
    }
  }
}

// 处理Tab切换
const handleTabChange = (tabName: string) => {
  if (props.symbol && props.market && (props.market === 'SH' || props.market === 'SZ')) {
    if (tabName === 'bondOverview') {
      debouncedFetchBondInfo(props.symbol, props.market)
    } else {
      fetchTipsData(props.symbol, props.market)
    }
  }
}

// 监听 props 变化并获取数据
watch(() => [props.symbol, props.market], ([newSymbol, newMarket]) => {
  if (newSymbol && newMarket && (newMarket === 'SH' || newMarket === 'SZ')) {
    // 获取债券概况信息
    if (activeTab.value === 'bondOverview') {
      debouncedFetchBondInfo(newSymbol, newMarket)
    } else {
      // 获取提示数据
      fetchTipsData(newSymbol, newMarket)
    }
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

.bond-overview-content,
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

.bond-overview-modules,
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