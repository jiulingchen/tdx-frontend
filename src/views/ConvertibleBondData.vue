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
                <h1 class="page-title">可转债数据服务</h1>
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
      <CbQuickQuerySection
        v-model:querySymbol="querySymbol"
        @query="handleQueryEvent"
        @clear="clearQuery"
      />

      <!-- 实时报价显示 -->
      <RealTimeQuoteWrapper
        v-if="currentQuote"
        :symbol="currentQuote.symbol"
        :market="currentQuote.market"
        :quote="currentQuote"
        :price-decimals="3"
        :fetch-data="fetchCbQuote"
        @close="currentQuote = null"
        @update:quote="onQuoteUpdate"
      />

      <!-- K线图表显示 -->
      <KlineChartSection
        v-if="currentQuote"
        :symbol="currentQuote.symbol"
        :name="currentQuote.name"
        :k-category="kCategory"
        :bars="klineBars"
        :enable-realtime="true"
        :market="currentQuote.market"
        @update:k-category="kCategory = $event"
        @fetch-kline="(symbol, market, category) => fetchKlineData(symbol, category as any, market as 'SH' | 'SZ' | undefined)"
      />

      <!-- 价格监控 -->
      <PriceMonitorSection :is-cb-mode="true" />

      <div class="market-grid">
        <!-- 可转债市场概览和列表 -->
        <FinancialOverviewSection 
          :overview="overview"
          type="cb"
          @refresh="fetchMarketOverview"
        />
        <!-- 可转债列表（使用通用金融产品列表组件） -->
        <FinancialList
          title="可转债列表"
          type="cb"
          :list-market="listMarket"
          :loading="cbListLoading"
          :items="cbListItems"
          :page="cbListPage"
          :page-size="cbListPageSize"
          :total="cbListTotal"
          :show-market-selector="true"
          @update:list-market="handleListMarketChange"
          @fetch-list="handleFetchCbList"
          @page-change="handleCbListPageChange"
          @size-change="handleCbListSizeChange"
          @search="handleCbListSearch"
          @refresh="handleCbListRefresh"
          @view-details="handleViewCbDetails"
        />
      </div>

      <!-- 可转债最新提示与信息 -->
      <CbLatestTips
        :symbol="querySymbol"
        :market="getMarketFromSymbol(querySymbol)"
        :bond-name="currentQuote?.name"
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
import { onMounted } from 'vue'
import { CaretTop, TrendCharts } from '@element-plus/icons-vue'
import CbQuickQuerySection from '../components/Cb/QuickQuerySection.vue'
import { RealTimeQuoteWrapper } from '@/components/Common/RealTimeQuote'
import { fetchCbQuote } from '@/components/Common/RealTimeQuote/adapters/cbAdapter'
import { KlineChartSection } from '@/components/Common/KlineChart'
import { PriceMonitorSection } from '@/components/Common/PriceMonitor'
import FinancialOverviewSection from '@/components/Market/FinancialOverviewSection.vue'
import { FinancialList } from '@/components/Common/FinancialList'
import CbLatestTips from '@/components/Cb/CbLatestTips.vue'
import { useConvertibleBond } from '@/modules/cb/useConvertibleBond'
import '@/assets/styles/components/Common/ConvertibleBondDataService.css'

// 使用可转债组合式函数
const {
  // 响应式状态
  querySymbol,
  currentQuote,
  cbListLoading,
  cbListItems,
  cbListPage,
  cbListPageSize,
  cbListTotal,
  showBackTop,
  isIconRotating,
  listMarket,
  kCategory,
  klineBars,
  overview,

  // 方法
  goBack,
  clearQuery,
  handleQuery,
  fetchKlineData,
  handleIconHover,
  handleIconLeave,
  scrollToTop,
  handleFetchCbList,
  handleCbListPageChange,
  handleCbListSizeChange,
  handleListMarketChange,
  handleCbListSearch,
  handleCbListRefresh,
  handleViewCbDetails,
  fetchMarketOverview
} = useConvertibleBond()

// 新增：创建一个适配器函数来处理CbQuickQuerySection的query事件
// 忽略未使用的market参数，因为市场参数通过代码前缀自动推断
const handleQueryEvent = (symbol: string) => {
  // 调用原有的handleQuery函数，传入symbol参数
  handleQuery(symbol)
}

// 实时报价更新处理
const onQuoteUpdate = () => {
  // 可以在这里处理报价更新逻辑
}

// 根据代码前缀获取市场
const getMarketFromSymbol = (symbol: string): 'SH' | 'SZ' => {
  if (!symbol) return 'SH'
  
  // 沪市可转债代码以11开头
  if (symbol.startsWith('11')) {
    return 'SH'
  }
  
  // 深市可转债代码以12开头
  if (symbol.startsWith('12')) {
    return 'SZ'
  }
  
  // 默认返回沪市
  return 'SH'
}

// 组件挂载时初始化
onMounted(() => {
  handleFetchCbList()
  fetchMarketOverview()
})
</script>