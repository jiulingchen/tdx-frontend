<template>
  <div class="dragon-tiger-list">
    <div v-if="!symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center">
        <div class="loading-content">
          <el-icon class="loading-icon"><Loading /></el-icon>
          <p class="loading-text">正在加载龙虎榜单数据...</p>
          <el-skeleton :rows="3" animated />
        </div>
      </div>
      
      <div v-else-if="error" class="center">
        <el-alert :title="error" type="error" show-icon />
        <div v-if="error.includes('422')" class="api-notice">
          <el-alert 
            title="数据源状态" 
            type="info" 
            show-icon 
            :closable="false"
            style="margin-top: 16px;"
          >
            <template #default>
              <p>龙虎榜单功能正在开发中。</p>
            </template>
          </el-alert>
        </div>
        <div v-else-if="retryCount < maxRetries" class="retry-section">
          <el-button 
            type="primary" 
            @click="retry"
            :loading="loading"
            style="margin-top: 16px;"
          >
            重试 ({{ retryCount }}/{{ maxRetries }})
          </el-button>
        </div>
        <div v-else class="max-retry-notice">
          <el-alert 
            title="已达到最大重试次数" 
            type="warning" 
            show-icon 
            :closable="false"
            style="margin-top: 16px;"
          >
            <template #default>
              <p>请检查网络连接或稍后再试。</p>
              <el-button 
                type="primary" 
                size="small" 
                @click="resetRetryCount"
                style="margin-top: 8px;"
              >
                重置重试
              </el-button>
            </template>
          </el-alert>
        </div>
      </div>

      <div v-else-if="!data || (!hasMarginTradingData && !hasFundFlowData && !hasPriceChangeData && !hasBlockTradeData)" class="center">
        <el-empty description="暂无龙虎榜单数据" />
      </div>

      <div v-else class="dragon-tiger-modules">
        <!-- 融资融券 -->
        <div class="dragon-tiger-section">
          <div class="section-header" @click="toggleMarginTradingCollapse">
            <div class="header-left">
              <el-icon class="header-icon"><TrendCharts /></el-icon>
              <div class="header-content">
                <h3 class="header-title">融资融券</h3>
                <span class="header-subtitle">Margin Trading</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isMarginTradingCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isMarginTradingCollapsed" class="section-content">
            <MarginTrading 
              :loading="loading"
              :margin-trading-data="data.marginTradingData"
            />
          </div>
        </div>

        <!-- 资金流向 -->
        <div class="dragon-tiger-section">
          <div class="section-header" @click="toggleFundFlowCollapse">
            <div class="header-left">
              <el-icon class="header-icon"><Money /></el-icon>
              <div class="header-content">
                <h3 class="header-title">资金流向</h3>
                <span class="header-subtitle">Fund Flow</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isFundFlowCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isFundFlowCollapsed" class="section-content">
            <FundFlow 
              :loading="loading"
              :fund-flow-data="data.fundFlowData"
            />
          </div>
        </div>

        <!-- 涨跌幅异动 -->
        <div class="dragon-tiger-section">
          <div class="section-header" @click="togglePriceChangeCollapse">
            <div class="header-left">
              <el-icon class="header-icon"><Warning /></el-icon>
              <div class="header-content">
                <h3 class="header-title">涨跌幅异动</h3>
                <span class="header-subtitle">Price Change Alert</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isPriceChangeCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isPriceChangeCollapsed" class="section-content">
            <PriceChange 
              :loading="loading"
              :price-change-data="data.priceChangeData"
            />
          </div>
        </div>

        <!-- 大宗交易 -->
        <div class="dragon-tiger-section">
          <div class="section-header" @click="toggleBlockTradeCollapse">
            <div class="header-left">
              <el-icon class="header-icon"><Document /></el-icon>
              <div class="header-content">
                <h3 class="header-title">大宗交易</h3>
                <span class="header-subtitle">Block Trade</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isBlockTradeCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isBlockTradeCollapsed" class="section-content">
            <BlockTrade 
              :loading="loading"
              :block-trade-data="data.blockTradeData"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch, ref, computed, defineAsyncComponent, nextTick } from 'vue'
import { ElSkeleton, ElEmpty, ElAlert, ElIcon } from 'element-plus'
import { TrendCharts, Money, Warning, Document, ArrowDown, Loading } from '@element-plus/icons-vue'
import { useDragonTigerList } from '../../../modules/market/dragonTigerList'
import type { DragonTigerListProps } from '../../../modules/market/types/dragonTigerListTypes'
import { debounce } from '../../../utils/asyncParser'

// 懒加载组件 - 性能优化版
const MarginTrading = defineAsyncComponent({
  loader: () => import('./MarginTrading.vue'),
  loadingComponent: ElSkeleton,
  delay: 100,  // 减少延迟
  timeout: 5000,  // 增加超时时间
  errorComponent: () => import('../../../components/ComingSoon.vue'),
  onError(error, retry, fail, attempts) {
    if (attempts <= 2) {
      retry()
    } else {
      fail()
    }
  }
})

const FundFlow = defineAsyncComponent({
  loader: () => import('./FundFlow.vue'),
  loadingComponent: ElSkeleton,
  delay: 100,
  timeout: 5000,
  errorComponent: () => import('../../../components/ComingSoon.vue'),
  onError(error, retry, fail, attempts) {
    if (attempts <= 2) {
      retry()
    } else {
      fail()
    }
  }
})

const PriceChange = defineAsyncComponent({
  loader: () => import('./PriceChange.vue'),
  loadingComponent: ElSkeleton,
  delay: 100,
  timeout: 5000,
  errorComponent: () => import('../../../components/ComingSoon.vue'),
  onError(error, retry, fail, attempts) {
    if (attempts <= 2) {
      retry()
    } else {
      fail()
    }
  }
})

const BlockTrade = defineAsyncComponent({
  loader: () => import('./BlockTrade.vue'),
  loadingComponent: ElSkeleton,
  delay: 100,
  timeout: 5000,
  errorComponent: () => import('../../../components/ComingSoon.vue'),
  onError(error, retry, fail, attempts) {
    if (attempts <= 2) {
      retry()
    } else {
      fail()
    }
  }
})

import { performanceMonitor } from '../../../utils/performanceUtils'
import { dragonTigerPerformanceMonitor } from '../../../utils/dragonTigerPerformance'

// Props
const props = defineProps<DragonTigerListProps>()

// 使用龙虎榜单数据
const { loading, error, data, retryCount, maxRetries, fetchData, retry, resetRetryCount, hasMarginTradingData, hasFundFlowData, hasPriceChangeData, hasBlockTradeData } = useDragonTigerList(props)

// 折叠状态管理 - 初始状态根据数据状态设置
const isMarginTradingCollapsed = ref(true)  // 默认折叠
const isFundFlowCollapsed = ref(true)        // 默认折叠
const isPriceChangeCollapsed = ref(true)     // 默认折叠
const isBlockTradeCollapsed = ref(true)      // 默认折叠

// 折叠切换函数
const toggleMarginTradingCollapse = () => {
  isMarginTradingCollapsed.value = !isMarginTradingCollapsed.value
}

const toggleFundFlowCollapse = () => {
  isFundFlowCollapsed.value = !isFundFlowCollapsed.value
}

const togglePriceChangeCollapse = () => {
  isPriceChangeCollapsed.value = !isPriceChangeCollapsed.value
}

const toggleBlockTradeCollapse = () => {
  isBlockTradeCollapsed.value = !isBlockTradeCollapsed.value
}

// 监听数据变化，自动折叠无数据的模块 - 性能优化版
watch([hasMarginTradingData, hasFundFlowData, hasPriceChangeData, hasBlockTradeData], async () => {
  await nextTick()
  
  // 使用批量更新减少重渲染
  const updates = {
    marginTrading: !hasMarginTradingData.value,
    fundFlow: !hasFundFlowData.value,
    priceChange: !hasPriceChangeData.value,
    blockTrade: !hasBlockTradeData.value
  }
  
  // 批量更新折叠状态
  isMarginTradingCollapsed.value = updates.marginTrading
  isFundFlowCollapsed.value = updates.fundFlow
  isPriceChangeCollapsed.value = updates.priceChange
  isBlockTradeCollapsed.value = updates.blockTrade
}, { immediate: true })

// 监听loading状态，在加载完成后立即检查数据状态 - 性能优化版
watch(loading, async (newLoading) => {
  if (!newLoading) {
    await nextTick()
    // 批量检查并设置折叠状态
    const updates = {
      marginTrading: !hasMarginTradingData.value,
      fundFlow: !hasFundFlowData.value,
      priceChange: !hasPriceChangeData.value,
      blockTrade: !hasBlockTradeData.value
    }
    
    isMarginTradingCollapsed.value = updates.marginTrading
    isFundFlowCollapsed.value = updates.fundFlow
    isPriceChangeCollapsed.value = updates.priceChange
    isBlockTradeCollapsed.value = updates.blockTrade
  }
})

// 监听props变化，重新获取数据 - 性能优化版（防抖）
const debouncedFetchData = debounce(async () => {
  if (props.symbol && props.market) {
    await nextTick()
    fetchData()
  }
}, 300)

watch(() => [props.symbol, props.market], async (newValues, oldValues) => {
  // 只有当symbol或market真正改变时才重新获取数据
  if (newValues[0] !== oldValues?.[0] || newValues[1] !== oldValues?.[1]) {
    debouncedFetchData()
  }
}, { immediate: true })

// 组件挂载时获取数据 - 性能监控版
onMounted(() => {
  dragonTigerPerformanceMonitor.startTimer('componentMount')
  performanceMonitor.startTimer('componentLoad')
  
  if (props.symbol && props.market) {
    fetchData()
  }
  
  const mountTime = dragonTigerPerformanceMonitor.endTimer('componentMount')
  const loadTime = performanceMonitor.endTimer('componentLoad')
  performanceMonitor.recordComponentLoad(loadTime)
  
  // 记录组件加载性能
  dragonTigerPerformanceMonitor.recordEvent({
    type: 'component_load',
    timestamp: Date.now(),
    duration: mountTime
  })
})
</script>

<style scoped>
.dragon-tiger-list {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100%;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 20px;
}

.loading-icon {
  font-size: 32px;
  color: #409eff;
  animation: spin 1s linear infinite;
}

.loading-text {
  color: #666;
  font-size: 14px;
  margin: 0;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.dragon-tiger-modules {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
}

/* 龙虎榜单模块样式 */
.dragon-tiger-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  width: 100%;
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
  width: 100%;
}

.api-notice {
  margin-top: 16px;
}

.api-notice code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .dragon-tiger-list {
    padding: 12px;
  }
  
  .dragon-tiger-modules {
    gap: 16px;
  }
}
</style>
