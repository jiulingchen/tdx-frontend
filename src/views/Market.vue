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
      <transition name="slide-fade">
        <el-card v-if="currentQuote" class="quote-display" shadow="hover">
          <template #header>
            <div class="card-header">
              <div class="header-left">
                <el-icon class="header-icon"><TrendCharts /></el-icon>
                <div class="header-text">
                  <span class="header-title">实时报价</span>
                  <span class="header-subtitle">{{ currentQuote.name }} ({{ currentQuote.symbol }})</span>
                </div>
                <el-tag :type="currentQuote.market === 'SH' ? 'success' : 'warning'" class="market-tag">{{ currentQuote.market === 'SH' ? '沪市' : '深市' }}</el-tag>
              </div>
              <el-button size="small" type="danger" plain @click="currentQuote = null">
                <el-icon><Close /></el-icon>
                关闭
              </el-button>
            </div>
          </template>
          <RealTimeQuoteCard 
            v-if="currentQuote" 
            :symbol="currentQuote.symbol" 
            :market="currentQuote.market" 
            :auto-refresh-interval="5000" 
          />
        </el-card>
      </transition>

      <!-- K线图展示 -->
      <transition name="slide-fade">
        <KlineChartSection 
          v-if="currentQuote"
          :symbol="currentQuote.symbol"
          :name="currentQuote.name"
          :k-category="kCategory"
          :bars="klineBars"
          @update:k-category="kCategory = $event"
          @fetch-kline="fetchKlineData"
        />
      </transition>

      <!-- 价格监控 -->
      <PriceMonitorSection v-model:show-monitor="showMonitor" />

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
import { TrendCharts, Close, CaretTop } from '@element-plus/icons-vue'
import QuickQuerySection from '../components/Market/QuickQuerySection.vue'
import KlineChartSection from '../components/Market/KlineChartSection.vue'
import PriceMonitorSection from '../components/Market/PriceMonitorSection.vue'
import MarketOverviewSection from '../components/Market/MarketOverviewSection.vue'
import StockListSection from '../components/Market/StockListSection.vue'
import CompanyProfileSection from '../components/Market/CompanyProfileSection.vue'
import LatestTips from '../components/Market/LatestTips.vue'
import LatestTipsCollapse from '../components/Market/LatestTipsCollapse.vue'
import RealTimeQuoteCard from '../components/RealTimeQuoteCard.vue'
import { useMarket } from '@/modules/market'
import '@/assets/styles/views/Market.css'

// 使用组合式函数
const {
  // 响应式状态
  querySymbol,
  queryMarket,
  currentQuote,
  showMonitor,
  overview,
  stockListLoading,
  stockListItems,
  stockListPage,
  stockListPageSize,
  stockListTotal,
  showBackTop,
  isIconRotating,
  klineBars,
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

</script>
