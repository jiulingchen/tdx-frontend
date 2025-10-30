<template>
  <div class="etf-quote-card">
    <div class="quote-header">
      <div class="symbol-info">
        <h3>{{ quoteData.name ? `${quoteData.symbol}(${quoteData.name})` : quoteData.symbol }}</h3>
        <span class="market-tag" :class="`market-${quoteData.market?.toLowerCase()}`">
          {{ quoteData.market === 'SH' ? '上交所' : '深交所' }}
        </span>
      </div>
      <div class="status-indicator" :class="{ connected: wsConnected }">
        <div class="status-dot"></div>
        <span>{{ wsConnected ? '实时' : '离线' }}</span>
      </div>
    </div>
    
    <div class="quote-content">
      <div class="price-section">
        <div class="current-price">
          <span class="price">{{ formatPrice(quoteData.last) }}</span>
          <span class="currency">元</span>
        </div>
        <div class="price-change" :class="priceChangeClass">
          <span class="change-amount">{{ formatPriceChange(priceChange) }}</span>
          <span class="change-percent">{{ formatPercentChange(percentChange) }}</span>
        </div>
      </div>
      
      <div class="price-details">
        <div class="detail-row">
          <span class="label">今开:</span>
          <span class="value">{{ formatPrice(quoteData.open) }}</span>
        </div>
        <div class="detail-row">
          <span class="label">最高:</span>
          <span class="value">{{ formatPrice(quoteData.high) }}</span>
        </div>
        <div class="detail-row">
          <span class="label">最低:</span>
          <span class="value">{{ formatPrice(quoteData.low) }}</span>
        </div>
        <div class="detail-row">
          <span class="label">昨收:</span>
          <span class="value">{{ formatPrice(quoteData.pre_close) }}</span>
        </div>
      </div>
      
      <div class="volume-details">
        <div class="detail-row">
          <span class="label">成交量:</span>
          <span class="value">{{ formatVolume(quoteData.volume) }}</span>
        </div>
        <div class="detail-row">
          <span class="label">成交额:</span>
          <span class="value">{{ formatAmount(quoteData.amount) }}</span>
        </div>
      </div>
    </div>
    
    <div class="quote-footer">
      <div class="timestamp">
        <span class="label">更新时间:</span>
        <span class="value">{{ formatTimestamp(quoteData.timestamp) }}</span>
      </div>
      <div class="loading-indicator" v-if="loading">
        <div class="spinner"></div>
        <span>更新中...</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useEtfQuoteWs } from '@/modules/etf/composables/useEtfQuoteWs'

interface Props {
  symbol: string
  market: 'SH' | 'SZ'
  name?: string
  autoConnect?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  name: '',
  autoConnect: true
})

// 使用ETF报价WebSocket
const {
  quoteData,
  loading,
  error,
  wsConnected,
  connect,
  disconnect,
  retry
} = useEtfQuoteWs({
  symbol: props.symbol,
  market: props.market,
  name: props.name,
  enabled: props.autoConnect
})

// 计算价格变化
const priceChange = computed(() => {
  if (!quoteData.value.last || !quoteData.value.pre_close) return 0
  return quoteData.value.last - quoteData.value.pre_close
})

const percentChange = computed(() => {
  if (!quoteData.value.pre_close || quoteData.value.pre_close === 0) return 0
  return (priceChange.value / quoteData.value.pre_close) * 100
})

const priceChangeClass = computed(() => {
  if (priceChange.value > 0) return 'positive'
  if (priceChange.value < 0) return 'negative'
  return 'neutral'
})

// 格式化函数
const formatPrice = (price: number | undefined) => {
  if (price === undefined || price === null) return '--'
  return price.toFixed(3)
}

const formatPriceChange = (change: number) => {
  if (change === 0) return '0.000'
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(3)}`
}

const formatPercentChange = (percent: number) => {
  if (percent === 0) return '0.00%'
  const sign = percent > 0 ? '+' : ''
  return `${sign}${percent.toFixed(2)}%`
}

const formatVolume = (volume: string | number | undefined) => {
  if (!volume) return '--'
  const num = typeof volume === 'string' ? parseInt(volume) : volume
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(2)}亿`
  } else if (num >= 10000) {
    return `${(num / 10000).toFixed(2)}万`
  }
  return num.toLocaleString()
}

const formatAmount = (amount: number | undefined) => {
  if (!amount) return '--'
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(2)}亿`
  } else if (amount >= 10000) {
    return `${(amount / 10000).toFixed(2)}万`
  }
  return amount.toLocaleString()
}

const formatTimestamp = (timestamp: string | undefined) => {
  if (!timestamp) return '--'
  try {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('zh-CN')
  } catch {
    return timestamp
  }
}

// 组件挂载时连接
onMounted(() => {
  if (props.autoConnect) {
    connect()
  }
})

// 组件卸载时断开连接
onBeforeUnmount(() => {
  disconnect()
})
</script>

<style scoped>
.etf-quote-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  min-width: 300px;
}

.quote-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fafafa;
  border-bottom: 1px solid #e8e8e8;
}

.symbol-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.symbol-info h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.market-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.market-tag.market-sh {
  background: #e3f2fd;
  color: #1976d2;
}

.market-tag.market-sz {
  background: #f3e5f5;
  color: #7b1fa2;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff4d4f;
  transition: background-color 0.3s;
}

.status-indicator.connected .status-dot {
  background: #52c41a;
}

.quote-content {
  padding: 20px;
}

.price-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.current-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price {
  font-size: 28px;
  font-weight: 600;
  color: #333;
}

.currency {
  font-size: 14px;
  color: #666;
}

.price-change {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.change-amount {
  font-size: 16px;
  font-weight: 500;
}

.change-percent {
  font-size: 14px;
}

.price-change.positive .change-amount,
.price-change.positive .change-percent {
  color: #ff4d4f;
}

.price-change.negative .change-amount,
.price-change.negative .change-percent {
  color: #52c41a;
}

.price-change.neutral .change-amount,
.price-change.neutral .change-percent {
  color: #666;
}

.price-details,
.volume-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.detail-row:last-child {
  border-bottom: none;
}

.label {
  font-size: 14px;
  color: #666;
}

.value {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.quote-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  background: #fafafa;
  border-top: 1px solid #e8e8e8;
  font-size: 12px;
  color: #666;
}

.timestamp {
  display: flex;
  align-items: center;
  gap: 4px;
}

.loading-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
}

.spinner {
  width: 12px;
  height: 12px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
