<template>
  <div class="real-time-quote-card" :class="{ 'loading': loading, 'error': error }">
    <div class="card-header">
      <div class="symbol-info">
        <div class="symbol-main">
          <span class="symbol">{{ symbol }}</span>
          <span v-if="displayName" class="stock-name-inline">{{ displayName }}</span>
          <span class="market" :class="market">{{ market }}</span>
        </div>
        
      </div>
      <div class="refresh-controls" v-if="showRefreshControls">
        <el-button 
          size="small" 
          :icon="Refresh" 
          @click="refreshQuote"
          :loading="loading"
          :disabled="loading"
          class="refresh-btn"
        >
          刷新
        </el-button>
        <el-switch
          v-model="autoRefresh"
          active-text="自动"
          inactive-text="手动"
          @change="toggleAutoRefresh"
          class="auto-switch"
        />
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="3" animated />
    </div>

    <div v-else-if="error" class="error-state">
      <el-alert
        :title="error"
        type="error"
        :closable="false"
        show-icon
      >
        <template #default>
          <el-button size="small" @click="refreshQuote">重试</el-button>
        </template>
      </el-alert>
    </div>

    <div v-else-if="quote" class="quote-content">
      <div class="price-section">
        <div class="current-price">
          <span class="price" :class="[priceChangeClass, priceAnimationClass]">{{ formatPrice(quote.last) }}</span>
          <span class="change" :class="priceChangeClass">
            {{ formatChange(quote.last - quote.pre_close) }}
            ({{ formatChangePercent(quote.last, quote.pre_close) }})
          </span>
        </div>
        <div class="price-details">
          <div class="detail-row">
            <span class="label">今开:</span>
            <span class="value">{{ formatPrice(quote.open) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">最高:</span>
            <span class="value">{{ formatPrice(quote.high) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">最低:</span>
            <span class="value">{{ formatPrice(quote.low) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">昨收:</span>
            <span class="value">{{ formatPrice(quote.pre_close) }}</span>
          </div>
        </div>
      </div>

      <div class="volume-section">
        <div class="detail-row">
          <span class="label">成交量:</span>
          <span class="value">{{ formatVolume(quote.volume) }}</span>
        </div>
        <div class="detail-row">
          <span class="label">成交额:</span>
          <span class="value">{{ formatAmount(quote.amount) }}</span>
        </div>
      </div>

      <div class="timestamp">
        更新时间: {{ formatTimestamp(quote.timestamp) }}
      </div>
    </div>

    <div v-else class="no-data">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
// 直接导入Refresh图标组件
import { Refresh } from '@element-plus/icons-vue'
// 使用默认导入方式导入模块
import realTimeQuoteCardModule from './RealTimeQuoteCard.ts'
import '@/assets/styles/components/RealTimeQuoteCard.css'
import type { RealTimeQuoteCardProps } from './RealTimeQuoteCard.ts'

// 从默认导出的模块中解构出需要的函数
const { useRealTimeQuoteCard } = realTimeQuoteCardModule

// 直接在defineProps中定义默认值，而不是引用本地变量
const props = withDefaults(defineProps<RealTimeQuoteCardProps>(), {
  symbol: '',
  market: 'SZ',
  autoRefreshInterval: 5000,
  showRefreshControls: true
})

// 使用组合式函数
const {
  loading,
  error,
  autoRefresh,
  stockName,
  quote,
  displayName,
  priceChangeClass,
  priceAnimationClass,
  fetchStockName,
  fetchQuote,
  refreshQuote,
  toggleAutoRefresh,
  formatPrice,
  formatChange,
  formatChangePercent,
  formatVolume,
  formatAmount,
  formatTimestamp
} = useRealTimeQuoteCard(props)

</script>