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
                <h1 class="page-title">股票数据服务</h1>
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
      <QuickQuerySection
        v-model:symbol="querySymbol"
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
        :fetch-data="fetchStockQuote"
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
      <PriceMonitorSection />

      <div class="market-grid">
      <!-- 市场概览 -->
        <MarketOverviewSection
          :overview="overview"
          @refresh="refreshOverview"
        />

        <!-- 股票列表 -->
        <StockListSection
          v-model:listMarket="listMarket"
          :loading="stockListLoading"
          :items="stockListItems"
          :page="stockListPage"
          :pageSize="stockListPageSize"
          :total="stockListTotal"
          @fetch-list="handleFetchStockList"
          @page-change="handleStockListPageChange"
          @size-change="handleStockListSizeChange"
          @update:listMarket="handleListMarketChange"
          @search="handleStockListSearch"
          @refresh="handleStockListRefresh"
          @view-details="handleViewStockDetails"
          />
        </div>

      <!-- 最新提示与公司信息 -->
      <LatestTips
        :symbol="querySymbol"
        :market="queryMarket"
        :stock-name="queryStockName"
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
import { computed } from 'vue'
import {CaretTop, TrendCharts} from '@element-plus/icons-vue'
import QuickQuerySection from '../components/Market/QuickQuerySection.vue'
import { KlineChartSection } from '@/components/Common/KlineChart'
import { PriceMonitorSection } from '@/components/Common/PriceMonitor'
import MarketOverviewSection from '../components/Market/MarketOverviewSection.vue'
import StockListSection from '../components/Market/StockListSection.vue'
import LatestTips from '../components/Market/LatestTips.vue'
import { RealTimeQuoteWrapper } from '@/components/Common/RealTimeQuote'
import { fetchStockQuote } from '@/components/Common/RealTimeQuote/adapters/stockAdapter'
import { adaptMarketQuote } from '@/components/Common/RealTimeQuote/adapters/marketAdapter'
import { useMarket } from '@/modules/market'
import '@/assets/styles/components/Common/StockDataService.css'

// 使用组合式函数
const {
// 响应式状态
  querySymbol,
  queryMarket,
  queryStockName,
  currentQuote,
  overview,
  stockListLoading,
  stockListItems,
  stockListPage,
  stockListPageSize,
  stockListTotal,
  showBackTop,
  isIconRotating,
  klineBars,
  klineName,
  listMarket,
  kCategory,

  // 方法
  goBack,
  clearQuery,
  handleQuery,
  fetchKlineData,
  handleIconHover,
  handleIconLeave,
  scrollToTop,
  refreshOverview,
  handleFetchStockList,
  handleStockListPageChange,
  handleStockListSizeChange,
  handleListMarketChange,
  handleStockListSearch,
  handleStockListRefresh,
  handleViewStockDetails
} = useMarket()

// 计算适配后的报价数据
const adaptedQuote = computed(() => {
  return currentQuote.value ? adaptMarketQuote(currentQuote.value, queryStockName.value) : undefined
})

// 实时报价更新处理
const onQuoteUpdate = () => {
  // 可以在这里处理报价更新逻辑
  // 当前未使用参数，如需处理报价更新可添加相应逻辑
}

// 组件挂载时确保获取市场概览数据
refreshOverview()
</script>