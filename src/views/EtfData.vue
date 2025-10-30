<template>
  <div class="market-page">
    <div class="page-header-wrapper">
      <el-page-header @back="goBack">
        <template #content>
          <div class="page-header-content">
            <div class="header-wrapper">
              <div class="icon-wrapper" @mouseenter="handleIconHover" @mouseleave="handleIconLeave">
                <el-icon class="page-icon" :class="{ 'icon-rotate': isIconRotating }"><TrendCharts /></el-icon>
                <div class="pulse-ring"></div>
                <div class="pulse-ring-inner"></div>
              </div>
              <div class="title-wrapper">
                <h1 class="page-title">ETF基金数据服务</h1>
                <p class="page-subtitle">实时行情 · 深度分析 · 智能监控</p>
                <div class="header-stats">
                  <el-tag type="primary" effect="dark" size="small">实时数据</el-tag>
                  <el-tag type="success" effect="dark" size="small">深度分析</el-tag>
                  <el-tag type="warning" effect="dark" size="small">智能预警</el-tag>
                </div>
              </div>
            </div>
          </div>
        </template>
      </el-page-header>
    </div>

    <div class="market-content">
      <!-- 快速查询区域 -->
      <EtfQuickQuerySection
        v-model:query-symbol="querySymbol"
        v-model:market="queryMarket"
        @query="handleQuery"
        @clear="clearQuery"
      />

      <!-- 实时报价显示 -->
      <RealTimeQuoteWrapper
        v-if="currentQuote"
        :symbol="currentQuote.symbol"
        :market="currentQuote.market"
        :quote="adaptedQuote"
        :price-decimals="3"
        :fetch-data="fetchEtfQuote"
        @close="currentQuote = null"
        @update:quote="onQuoteUpdate"
      />

      <!-- K线图展示 -->
      <transition name="slide-fade">
        <KlineChartSection
          v-if="currentQuote"
          :symbol="currentQuote.symbol"
          :name="klineName || adaptedQuote?.name"
          :k-category="kCategory"
          :bars="klineBars"
          :enable-realtime="true"
          @update:k-category="kCategory = $event"
          @fetch-kline="fetchKlineData"
        />
      </transition>

      <!-- 价格监控 -->
      <PriceMonitorSection :is-etf-mode="true" />

      <div class="market-grid">
        <!-- 市场概览 -->
        <MarketOverviewSection
          :overview="overview"
          @refresh="refreshOverview"
        />

        <!-- ETF列表 -->
        <EtfListSection
          v-model:listMarket="listMarket"
          :loading="etfListLoading"
          :items="etfListItems"
          :page="etfListPage"
          :pageSize="etfListPageSize"
          :total="etfListTotal"
          @fetch-list="handleFetchEtfList"
          @page-change="handleEtfListPageChange"
          @size-change="handleEtfListSizeChange"
          @update:listMarket="handleListMarketChange"
          @search="handleEtfListSearch"
          @refresh="handleEtfListRefresh"
          @view-details="handleViewEtfDetails"
          />
      </div>

      <!-- ETF最新提示与信息 -->
      <EtfLatestTips
        :symbol="querySymbol"
        :market="getMarketFromSymbol(querySymbol)"
        :etf-name="currentQuote?.name"
      />
    </div>

    <!-- 回到顶部按钮 -->
    <transition name="fade">
      <div v-show="showBackTop" class="back-top" @click="scrollToTop">
        <el-icon class="back-top-icon"><CaretTop /></el-icon>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { CaretTop, TrendCharts } from '@element-plus/icons-vue'
import EtfQuickQuerySection from '@/components/Etf/EtfQuickQuerySection.vue'
import { RealTimeQuoteWrapper } from '@/components/Common/RealTimeQuote'
import { fetchEtfQuote } from '@/components/Common/RealTimeQuote/adapters/etfAdapter'
import { KlineChartSection } from '@/components/Common/KlineChart'
import { PriceMonitorSection } from '@/components/Common/PriceMonitor'
import MarketOverviewSection from '@/components/Market/MarketOverviewSection.vue'
import EtfListSection from '@/components/Etf/EtfListSection.vue'
import EtfLatestTips from '@/components/Etf/EtfLatestTips.vue'
import { useEtf } from '@/modules/etf/useEtf'
import '@/assets/styles/components/Common/EtfDataService.css'

// 使用ETF组合式函数
const {
  // 响应式状态
  querySymbol,
  queryMarket,
  currentQuote,
  etfListLoading,
  etfListItems,
  etfListPage,
  etfListPageSize,
  etfListTotal,
  showBackTop,
  isIconRotating,
  listMarket,
  kCategory,
  klineBars,
  klineName,
  overview,
  adaptedQuote,

  // 方法
  goBack,
  handleQuery,
  clearQuery,
  fetchKlineData,
  handleIconHover,
  handleIconLeave,
  scrollToTop,
  handleFetchEtfList,
  handleEtfListPageChange,
  handleEtfListSizeChange,
  handleListMarketChange,
  handleEtfListSearch,
  handleEtfListRefresh,
  handleViewEtfDetails,
  refreshOverview
} = useEtf()


// 实时报价更新处理
const onQuoteUpdate = () => {
  // 可以在这里处理报价更新逻辑
}

// 根据代码前缀获取市场
const getMarketFromSymbol = (symbol: string): 'SH' | 'SZ' => {
  if (!symbol) return 'SH'
  
  // 上交所ETF代码
  if (symbol.startsWith('510') || symbol.startsWith('511') || 
      symbol.startsWith('512') || symbol.startsWith('513') ||
      symbol.startsWith('515') || symbol.startsWith('516') ||
      symbol.startsWith('517') || symbol.startsWith('518') ||
      symbol.startsWith('588')) {
    return 'SH'
  }
  
  // 深交所ETF代码
  if (symbol.startsWith('159')) {
    return 'SZ'
  }
  
  // 默认返回上交所
  return 'SH'
}

// 组件挂载时初始化
onMounted(() => {
  handleFetchEtfList()
  refreshOverview()
})
</script>

<style scoped>
.market-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.page-header-wrapper {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px 0;
  margin-bottom: 24px;
}

.page-header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.header-wrapper {
  display: flex;
  align-items: center;
  gap: 20px;
}

.icon-wrapper {
  position: relative;
  cursor: pointer;
}

.page-icon {
  font-size: 48px;
  transition: transform 0.3s ease;
}

.icon-rotate {
  transform: rotate(360deg);
}

.pulse-ring,
.pulse-ring-inner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.pulse-ring {
  width: 60px;
  height: 60px;
}

.pulse-ring-inner {
  width: 80px;
  height: 80px;
  animation-delay: 0.5s;
}

@keyframes pulse {
  0% {
    transform: translate(-50%, -50%) scale(0.8);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 0;
  }
}

.title-wrapper h1 {
  margin: 0 0 8px 0;
  font-size: 32px;
  font-weight: 700;
}

.title-wrapper p {
  margin: 0 0 16px 0;
  font-size: 16px;
  opacity: 0.9;
}

.header-stats {
  display: flex;
  gap: 8px;
}

.market-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.market-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.etf-list-container {
  margin-top: 24px;
}

.back-top {
  position: fixed;
  right: 30px;
  bottom: 30px;
  width: 50px;
  height: 50px;
  background: #1890ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
  transition: all 0.3s ease;
  z-index: 1000;
}

.back-top:hover {
  background: #40a9ff;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(24, 144, 255, 0.4);
}

.back-top-icon {
  color: white;
  font-size: 20px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .market-grid {
    grid-template-columns: 1fr;
  }
  
  .header-wrapper {
    flex-direction: column;
    text-align: center;
  }
  
  .title-wrapper h1 {
    font-size: 24px;
  }
}
</style>