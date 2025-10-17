<template>
  <div class="convertible-bond-page">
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
        v-model:queryMarket="queryMarket"
        @query="handleQuery"
        @clear="clearQuery"
      />

      <!-- 实时报价显示 -->
      <CbRealTimeQuoteSection
        v-if="currentQuote"
        :symbol="currentQuote.symbol"
        :market="queryMarket"
        @close="currentQuote = null"
      />

      <div class="market-grid">
        <!-- 可转债列表 -->
        <el-card class="cb-list-section" shadow="never">
          <template #header>
            <div class="section-header">
              <div class="header-left">
                <el-icon class="header-icon"><List /></el-icon>
                <span class="header-title">可转债列表</span>
              </div>
              <div class="header-controls">
                <el-select
                  v-model="listMarket"
                  size="small"
                  @change="handleListMarketChange"
                  class="market-select"
                >
                  <el-option label="全部市场" value="ALL"></el-option>
                  <el-option label="沪市 (SH)" value="SH"></el-option>
                  <el-option label="深市 (SZ)" value="SZ"></el-option>
                </el-select>
                <el-input
                  v-model="searchKeyword"
                  size="small"
                  placeholder="搜索可转债"
                  clearable
                  class="search-input"
                  @clear="handleSearchClear"
                  @keyup.enter="handleSearch"
                >
                  <template #suffix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
                <el-button
                  size="small"
                  type="primary"
                  :icon="Refresh"
                  @click="handleCbListRefresh"
                  :loading="cbListLoading"
                >
                  刷新
                </el-button>
              </div>
            </div>
          </template>

          <el-table
            :data="cbListItems"
            v-loading="cbListLoading"
            stripe
            class="cb-list-table"
            @row-click="handleViewCbDetails"
          >
            <el-table-column prop="symbol" label="代码" width="80" />
            <el-table-column prop="name" label="名称" min-width="120" />
            <el-table-column prop="lastPrice" label="最新价" width="100" align="right">
              <template #default="{ row }">
                {{ formatPrice(row.lastPrice) }}
              </template>
            </el-table-column>
            <el-table-column label="涨跌额" width="100" align="right">
              <template #default="{ row }">
                <span :class="getPriceChangeClass(row.changePercent)">
                  {{ formatChangeFromPercent(row.lastPrice, row.changePercent) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="changePercent" label="涨跌幅" width="100" align="right">
              <template #default="{ row }">
                <span :class="getPriceChangeClass(row.changePercent)">
                  {{ formatChangePercent(row.lastPrice || 0, (row.lastPrice || 0) / (1 + (row.changePercent || 0) / 100)) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="volume" label="成交量" width="120" align="right">
              <template #default="{ row }">
                {{ formatVolume(row.volume) }}
              </template>
            </el-table-column>
            <el-table-column prop="turnover" label="成交额" width="120" align="right">
              <template #default="{ row }">
                {{ formatTurnover(row.turnover) }}
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="cbListPage"
              v-model:page-size="cbListPageSize"
              :total="cbListTotal"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleCbListSizeChange"
              @current-change="handleCbListPageChange"
            />
          </div>
        </el-card>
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
import { ref, onMounted } from 'vue'
import { CaretTop, TrendCharts, Refresh, Search, List } from '@element-plus/icons-vue'
import CbQuickQuerySection from '../components/Cb/QuickQuerySection.vue'
import CbRealTimeQuoteSection from '../components/Cb/CbRealTimeQuoteSection.vue'
import { useConvertibleBond } from '@/modules/cb/useConvertibleBond'
import '@/assets/styles/views/Market.css'

// 使用可转债组合式函数
const {
  // 响应式状态
  querySymbol,
  queryMarket,
  currentQuote,
  cbListLoading,
  cbListItems,
  cbListPage,
  cbListPageSize,
  cbListTotal,
  showBackTop,
  isIconRotating,
  listMarket,

  // 方法
  goBack,
  clearQuery,
  handleQuery,
  handleIconHover,
  handleIconLeave,
  scrollToTop,
  handleFetchCbList,
  handleCbListPageChange,
  handleCbListSizeChange,
  handleListMarketChange,
  handleCbListSearch,
  handleCbListRefresh,
  handleViewCbDetails
} = useConvertibleBond()

// 搜索关键词
const searchKeyword = ref('')

// 获取价格变化类
const getPriceChangeClass = (change: number) => {
  return change > 0 ? 'positive' : change < 0 ? 'negative' : ''
}

// 格式化价格
const formatPrice = (price: number) => {
  return price !== undefined ? price.toFixed(2) : '--'
}

// 格式化涨跌幅
const formatChangePercent = (last: number, preClose: number) => {
  if (last === undefined || preClose === undefined || preClose === 0) return '--'
  const changePercent = ((last - preClose) / preClose) * 100
  const sign = changePercent > 0 ? '+' : ''
  return `${sign}${changePercent.toFixed(2)}%`
}

// 根据最新价和涨跌幅计算涨跌额
const formatChangeFromPercent = (lastPrice: number | undefined, changePercent: number | undefined) => {
  if (lastPrice === undefined || changePercent === undefined) return '--'
  // 根据公式: 涨跌额 = 最新价 - 昨收价, 涨跌幅 = (最新价 - 昨收价) / 昨收价 * 100%
  // 可得: 昨收价 = 最新价 / (1 + 涨跌幅/100)
  // 涨跌额 = 最新价 - 昨收价 = 最新价 - 最新价 / (1 + 涨跌幅/100)
  const preClose = lastPrice / (1 + changePercent / 100)
  const change = lastPrice - preClose
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(2)}`
}

// 格式化成交量
const formatVolume = (volume: number) => {
  if (volume === undefined) return '--'
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
}

// 格式化成交额
const formatTurnover = (turnover: number) => {
  if (turnover === undefined) return '--'
  if (turnover >= 100000000) {
    return `${(turnover / 100000000).toFixed(2)}亿`
  } else if (turnover >= 10000) {
    return `${(turnover / 10000).toFixed(2)}万`
  }
  return turnover.toString()
}

// 搜索处理
const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    handleCbListSearch(searchKeyword.value.trim())
  } else {
    handleFetchCbList()
  }
}

// 清空搜索
const handleSearchClear = () => {
  handleFetchCbList()
}

// 组件挂载时初始化
onMounted(() => {
  handleFetchCbList()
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

.cb-list-section {
  margin-top: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.header-controls {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.market-select,
.search-input {
  width: 120px;
}

.cb-list-table {
  width: 100%;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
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

  .section-header {
    flex-direction: column;
    align-items: stretch;
  }

  .header-controls {
    justify-content: stretch;
  }

  .market-select,
  .search-input {
    flex: 1;
    width: auto;
  }
}
</style>
