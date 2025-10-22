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
import { useConvertibleBond } from '@/modules/cb/useConvertibleBond'
import '@/assets/styles/views/Market.css'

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

// 组件挂载时初始化
onMounted(() => {
  handleFetchCbList()
  fetchMarketOverview()
})
</script>

<style scoped>
.page-header-wrapper {
  margin-bottom: 24px;
}

.market-content {
  padding: 0 20px 20px;
}

.quote-display {
  margin-bottom: 20px;
}

.quote-content {
  padding: 20px;
}

.price-section {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
}

.current-price {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.price {
  font-size: 32px;
  font-weight: bold;
  color: #333;
}

.change {
  font-size: 16px;
  font-weight: 500;
}

.change.positive {
  color: #f56c6c;
}

.change.negative {
  color: #409eff;
}

.price-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  min-width: 200px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
}

.label {
  color: #606266;
}

.value {
  font-weight: 500;
  color: #333;
}

.market-grid {
  margin-top: 20px;
}

.positive {
  color: #f56c6c;
}

.negative {
  color: #409eff;
}

.back-top {
  position: fixed;
  bottom: 50px;
  right: 50px;
  z-index: 1000;
  width: 40px;
  height: 40px;
  background: #409eff;
  color: #fff;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.back-top:hover {
  background: #66b1ff;
}

.back-top-icon {
  font-size: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .market-content {
    padding: 0 12px 12px;
  }

  .price-section {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
