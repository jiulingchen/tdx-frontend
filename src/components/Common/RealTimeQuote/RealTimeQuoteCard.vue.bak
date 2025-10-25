<template>
  <div class="real-time-quote-card" :class="{ 'loading': loading, 'error': error }">
    <div class="card-header">
      <div class="symbol-info">
        <div class="symbol-main">
          <span class="symbol">{{ quoteData?.symbol }}</span>
          <span v-if="quoteData?.name" class="name">{{ quoteData.name }}</span>
          <span class="market" :class="quoteData?.market">{{ quoteData?.market }}</span>
        </div>
      </div>
      <div class="refresh-controls" v-if="showRefreshControls">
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
      <el-skeleton :rows="5" animated />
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

    <div v-else-if="quoteData" class="quote-content">
      <div class="price-section">
        <div class="current-price">
          <span class="price" :class="[priceChangeClass, priceAnimationClass]">
            {{ formatNumber(quoteData.lastPrice, priceDecimals) }}
          </span>
          <span class="change" :class="priceChangeClass">
            {{ formatChange(quoteData.change) }}
            ({{ formatChangePercent(quoteData.changePercent) }})
          </span>
        </div>
        <div class="price-details">
          <div class="detail-row">
            <span class="label">今开:</span>
            <span class="value">{{ formatNumber(quoteData.open, priceDecimals) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">最高:</span>
            <span class="value">{{ formatNumber(quoteData.high, priceDecimals) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">最低:</span>
            <span class="value">{{ formatNumber(quoteData.low, priceDecimals) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">昨收:</span>
            <span class="value">{{ formatNumber(quoteData.prevClose, priceDecimals) }}</span>
          </div>
        </div>
      </div>

      <div class="volume-section">
        <div class="detail-row">
          <span class="label">成交量:</span>
          <span class="value">{{ formatVolume(quoteData.volume) }}</span>
        </div>
        <div class="detail-row">
          <span class="label">成交额:</span>
          <span class="value">{{ formatTurnover(quoteData.turnover) }}</span>
        </div>
      </div>
      
      <div class="timestamp">
        更新时间: {{ formatUpdateTime(quoteData?.updateTime) }}
      </div>
    </div>

    <div v-else class="no-data">
      <el-empty description="暂无行情数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import type { RealTimeQuoteData } from './types.ts'
import { useRealTimeQuote } from './useRealTimeQuote.ts'

const props = withDefaults(defineProps<{
  symbol?: string
  market?: string
  quote?: RealTimeQuoteData
  autoRefreshInterval?: number
  showRefreshControls?: boolean
  priceDecimals?: number
  fetchData?: (symbol: string, market: string) => Promise<RealTimeQuoteData>
}>(), {
  autoRefreshInterval: 5000,
  showRefreshControls: true,
  priceDecimals: 2,
  fetchData: undefined
})

const emit = defineEmits<{
  (e: 'update:quote', quote: RealTimeQuoteData): void
}>()

// 使用组合式函数
const {
  quoteData,
  loading,
  error,
  autoRefresh,
  priceChangeClass,
  priceAnimationClass,
  refreshQuote,
  toggleAutoRefresh,
  formatNumber,
  formatChange,
  formatChangePercent,
  formatVolume,
  formatTurnover,
  formatUpdateTime
} = useRealTimeQuote(props)

// 监听报价数据变化
watch(() => props.quote, (newQuote) => {
  if (newQuote) {
    quoteData.value = newQuote
  }
}, { immediate: true })
</script>

<style scoped>
@import '@/assets/styles/components/TrulyUnifiedRealTimeQuoteCard.css';
</style>