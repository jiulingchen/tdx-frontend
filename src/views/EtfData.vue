<template>
  <div class="market-page etf-page">
    <PageHeader
      title="ETF基金数据服务"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 快速查询区域 -->
      <EtfQuickQuerySection
        v-model:query-symbol="querySymbol"
        v-model:market="queryMarket"
        :loading="isLoading"
        @query="handleQuery"
        @clear="clearQuery"
      />

      <!-- 实时报价显示 -->
      <RealTimeQuoteWrapper
        v-if="currentQuote"
        :key="`quote-${componentRefreshKey}`"
        :symbol="currentQuote.symbol"
        :market="currentQuote.market"
        :quote="adaptedQuote || undefined"
        :price-decimals="3"
        :fetch-data="fetchEtfQuoteWrapper"
        :is-etf-mode="true"
        @close="currentQuote = null"
        @update:quote="onQuoteUpdate"
      />

      <!-- K线图展示 -->
      <transition name="slide-fade">
        <KlineChartSection
          v-if="currentQuote"
          :key="`kline-${componentRefreshKey}`"
          :symbol="currentQuote.symbol"
          :market="currentQuote.market"
          :name="klineName || adaptedQuote?.name"
          :k-category="kCategory as KCategory"
          :bars="klineBars"
          :enable-realtime="true"
          @update:k-category="kCategory = $event as KCategory"
          @fetch-kline="fetchKlineDataWrapper"
        />
      </transition>

      <!-- 价格监控 -->
      <PriceMonitorSection :key="`monitor-${componentRefreshKey}`" :is-etf-mode="true" />

      <div class="market-grid">
        <!-- 市场概览 -->
        <FinancialOverviewSection
          :overview="overviewForUi"
          type="etf"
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
          @quick-query="handleViewEtfDetails"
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
import { ref, onMounted, computed } from 'vue'
import { CaretTop } from '@element-plus/icons-vue'
import { PageHeader } from '@/components/Common/PageHeader'
import EtfQuickQuerySection from '@/components/Etf/EtfQuickQuerySection.vue'
import { RealTimeQuoteWrapper } from '@/components/Common/RealTimeQuote'
import { fetchEtfQuote } from '@/components/Common/RealTimeQuote/adapters/etfAdapter'
import { KlineChartSection } from '@/components/Common/KlineChart'
import { PriceMonitorSection } from '@/components/Common/PriceMonitor'
import FinancialOverviewSection from '@/components/Market/FinancialOverviewSection.vue'
import EtfListSection from '@/components/Etf/EtfListSection.vue'
import EtfLatestTips from '@/components/Etf/EtfLatestTips.vue'
import '@/assets/styles/components/Common/EtfDataService.css'

// 与 KlineChartSection 对齐的联合类型
type KCategory = 'day' | '1m' | '5m' | '15m' | '30m' | '60m' | 'week' | 'month'

// 直接同步导入 composable，因为 composable 必须在 setup 的同步上下文中调用才能注册生命周期钩子
// 虽然直接导入，但 composable 内部已经使用了依赖注入，所以不会造成强耦合
import { useEtf } from '@/modules/etf/useEtf'

// 在 setup 的顶层同步调用 composable
const useEtfResult = useEtf()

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
    listMarket,
    kCategory,
    klineBars,
    klineName,
    overview,
    adaptedQuote,
    isLoading,
    componentRefreshKey,

    // 方法
    goBack,
    handleQuery,
    clearQuery,
    fetchKlineData,
    scrollToTop,
    handleFetchEtfList,
    handleEtfListPageChange,
    handleEtfListSizeChange,
    handleListMarketChange,
    handleEtfListSearch,
    handleEtfListRefresh,
    handleViewEtfDetails,
    refreshOverview
  } = useEtfResult || {
  querySymbol: ref(''),
  queryMarket: ref('SH' as 'SH' | 'SZ'),
  currentQuote: ref(null),
  etfListLoading: ref(false),
  etfListItems: ref([]),
  etfListPage: ref(1),
  etfListPageSize: ref(20),
  etfListTotal: ref(0),
  showBackTop: ref(false),
  listMarket: ref('SH' as 'SH' | 'SZ'),
  kCategory: ref('day'),
  klineBars: ref([]),
  klineName: ref(''),
  overview: ref(null),
  adaptedQuote: ref(null),
  isLoading: ref(false),
  componentRefreshKey: ref(0),
  goBack: () => {},
  handleQuery: async () => {},
  clearQuery: () => {},
  fetchKlineData: async () => {},
  scrollToTop: () => {},
  handleFetchEtfList: async () => {},
  handleEtfListPageChange: () => {},
  handleEtfListSizeChange: () => {},
  handleListMarketChange: () => {},
  handleEtfListSearch: async () => {},
  handleEtfListRefresh: async () => {},
  handleViewEtfDetails: () => {},
  refreshOverview: async () => {}
}

// 适配 KlineChartSection 的 @fetch-kline 签名
// 组件触发顺序为 (symbol, market: string, category: string)
const fetchKlineDataWrapper = (symbol: string, market: string, category: string) => {
  return fetchKlineData(symbol, category as KCategory, market as 'SH' | 'SZ')
}

// 适配 RealTimeQuoteWrapper 的 fetch-data 签名
// 将 string 类型的 market 转换为 'SH' | 'SZ'
const fetchEtfQuoteWrapper = async (symbol: string, market: string) => {
  const quote = await fetchEtfQuote(symbol, market as 'SH' | 'SZ')
  // 确保返回的类型与RealTimeQuoteCard组件期望的类型兼容
  return {
    symbol: quote.symbol,
    name: quote.name,
    market: quote.market,
    lastPrice: quote.lastPrice,
    change: quote.change,
    changePercent: quote.changePercent,
    volume: quote.volume,
    turnover: quote.turnover !== undefined ? quote.turnover : 0, // 确保turnover是必需的number类型
    open: quote.open || quote.openPrice || 0,
    high: quote.high || quote.highPrice || 0,
    low: quote.low || quote.lowPrice || 0,
    prevClose: quote.prevClose || quote.preClosePrice || 0,
    updateTime: quote.updateTime || new Date().toISOString()
  }
}

// 适配 FinancialOverviewData 数据结构
const overviewForUi = computed(() => {
  const ov = overview.value as any
  return {
    szCount: ov?.szCount || 0,
    shCount: ov?.shCount || 0,
    totalVolume: ov?.totalVolume || 0,
    totalAmount: ov?.totalAmount || ov?.totalVolume || 0 // 如果没有totalAmount，使用totalVolume
  }
})


// 实时报价更新处理
const onQuoteUpdate = (quote: any) => {
  // 更新当前报价数据
  if (currentQuote.value) {
    Object.assign(currentQuote.value, quote)
  }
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
  // 初始化数据
  handleFetchEtfList()
  refreshOverview()
})
</script>

<style scoped>
/* ETF 页面仅保留必要的过渡与回到顶部按钮，以与股票/可转债保持一致视觉来自公共样式 */
.back-top {
  position: fixed;
  right: 30px;
  bottom: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 1000;
  background: linear-gradient(135deg, #e6a23c, #f3d19e);
  box-shadow: 0 6px 16px rgba(230, 162, 60, 0.4);
}

.back-top:hover {
  box-shadow: 0 12px 24px rgba(230, 162, 60, 0.6);
  transform: translateY(-2px);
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
  .back-top {
    right: 20px;
    bottom: 20px;
  }
}
</style>