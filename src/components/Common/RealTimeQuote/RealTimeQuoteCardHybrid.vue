<template>
  <div class="real-time-quote-card" :class="{ 'loading': loading, 'error': error }">
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="3" animated />
    </div>
    
    <div v-else-if="error" class="error-state">
      <el-alert :title="error" type="error" show-icon />
      <div class="retry-section">
        <el-button @click="retryConnection" size="small" type="primary">
          重试连接
        </el-button>
        <el-switch
          v-model="useWebSocket"
          active-text="WebSocket模式"
          inactive-text="HTTP模式"
          @change="toggleConnectionMode"
          style="margin-left: 15px;"
        />
      </div>
    </div>
    
    <div v-else-if="quoteData" class="quote-content">
      <div class="header">
        <div class="symbol-info">
          <span class="symbol">{{ quoteData.name ? `${quoteData.symbol}(${quoteData.name})` : quoteData.symbol }}</span>
        </div>
        <div class="market-tag">
          <el-tag :type="quoteData.market === 'SH' ? 'success' : 'warning'">
            {{ quoteData.market === 'SH' ? '沪市' : '深市' }}
          </el-tag>
        </div>
      </div>
      
      <div class="connection-status">
        <el-tag :type="connectionStatus.type" size="small">
          {{ connectionStatus.text }}
        </el-tag>
        <el-switch
          v-model="useWebSocket"
          active-text="WebSocket"
          inactive-text="HTTP"
          @change="toggleConnectionMode"
          style="margin-left: 15px;"
        />
      </div>
      
      <div class="price-section">
        <div class="current-price">
          <span class="price" :class="[priceChangeClass, priceAnimationClass]">
            {{ formatNumber(quoteData.lastPrice, props.priceDecimals) }}
          </span>
          <span class="change" :class="priceChangeClass">
            {{ formatChange(quoteData.change) }}
            ({{ formatChangePercent(quoteData.changePercent) }})
          </span>
        </div>
        
        <div class="price-details">
          <div class="detail-row">
            <span class="label">今开:</span>
            <span class="value">{{ formatNumber(quoteData.open, props.priceDecimals) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">最高:</span>
            <span class="value">{{ formatNumber(quoteData.high, props.priceDecimals) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">最低:</span>
            <span class="value">{{ formatNumber(quoteData.low, props.priceDecimals) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">昨收:</span>
            <span class="value">{{ formatNumber(quoteData.prevClose, props.priceDecimals) }}</span>
          </div>
        </div>
      </div>
      
      <div class="trade-info">
        <div class="info-item">
          <span class="label">成交量:</span>
          <span class="value">{{ formatVolume(quoteData.volume) }}</span>
        </div>
        <div class="info-item">
          <span class="label">成交额:</span>
          <span class="value">{{ formatTurnover(quoteData.turnover) }}</span>
        </div>
        <div class="info-item">
          <span class="label">更新时间:</span>
          <span class="value">{{ formatUpdateTime(quoteData.updateTime) }}</span>
        </div>
      </div>
      
      <div v-if="props.showRefreshControls" class="controls">
        <el-button 
          type="primary" 
          size="small" 
          :loading="loading" 
          @click="refreshQuote"
        >
          刷新
        </el-button>
        <el-switch
          v-model="autoRefresh"
          active-text="自动刷新"
          @change="toggleAutoRefresh"
        />
      </div>
    </div>
    
    <div v-else class="no-data">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRealTimeQuote } from './useRealTimeQuote'
import { marketServiceWs } from '@/modules/market/marketServiceWs'
import type { RealTimeQuoteProps, RealTimeQuoteData } from './types'

const props = withDefaults(defineProps<RealTimeQuoteProps>(), {
  autoRefreshInterval: 5000,
  showRefreshControls: true,
  priceDecimals: 2
})

const emit = defineEmits<{
  (e: 'update:quote', quote: RealTimeQuoteData): void
}>()

// 使用原有的实时报价组合式函数（HTTP方式）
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

// WebSocket相关状态
const useWebSocket = ref(true)
const wsConnected = ref(false)
const wsService = ref<any>(null)

// 连接状态计算属性
const connectionStatus = computed(() => {
  if (useWebSocket.value) {
    return wsConnected.value 
      ? { type: 'success', text: 'WebSocket已连接' } 
      : { type: 'warning', text: 'WebSocket连接中...' }
  } else {
    return { type: 'info', text: 'HTTP模式' }
  }
})

// WebSocket数据回调
const wsCallbacks = {
  onQuoteUpdate: (quote: any) => {
    // 转换WebSocket数据格式为RealTimeQuoteData
    const convertedQuote: RealTimeQuoteData = {
      symbol: quote.symbol,
      name: quoteData.value?.name || '',
      market: quote.market,
      lastPrice: quote.last,
      change: quote.last - quote.pre_close,
      changePercent: quote.pre_close !== 0 
        ? ((quote.last - quote.pre_close) / quote.pre_close) * 100 
        : 0,
      volume: quote.volume,
      turnover: quote.amount,
      open: quote.open,
      high: quote.high,
      low: quote.low,
      prevClose: quote.pre_close,
      updateTime: quote.timestamp
    }
    
    // 更新数据
    quoteData.value = convertedQuote
    error.value = null
    wsConnected.value = true
  },
  onError: (err: Error) => {
    error.value = err.message || 'WebSocket连接错误'
    wsConnected.value = false
  },
  onOpen: () => {
    error.value = null
    wsConnected.value = true
  },
  onClose: () => {
    wsConnected.value = false
  }
}

// 订阅WebSocket数据
const subscribeWebSocket = () => {
  if (!props.symbol || !props.market) return
  
  try {
    wsService.value = marketServiceWs.subscribeQuote(props.symbol, props.market as 'SH' | 'SZ', wsCallbacks)
  } catch (err: any) {
    error.value = err?.message || '订阅失败'
  }
}

// 取消订阅WebSocket数据
const unsubscribeWebSocket = () => {
  if (wsService.value) {
    marketServiceWs.unsubscribeQuote()
    wsService.value = null
  }
  wsConnected.value = false
}

// 切换连接模式
const toggleConnectionMode = (useWs: boolean) => {
  if (useWs) {
    // 切换到WebSocket模式
    unsubscribeWebSocket()
    subscribeWebSocket()
  } else {
    // 切换到HTTP模式
    unsubscribeWebSocket()
    // 重新触发HTTP请求
    refreshQuote()
  }
}

// 重试连接
const retryConnection = () => {
  if (useWebSocket.value) {
    unsubscribeWebSocket()
    subscribeWebSocket()
  } else {
    refreshQuote()
  }
}

// 监听参数变化
watch(() => [props.symbol, props.market], () => {
  if (useWebSocket.value) {
    unsubscribeWebSocket()
    subscribeWebSocket()
  }
}, { immediate: true })

// 组件挂载时开始连接
onMounted(() => {
  if (useWebSocket.value && props.symbol && props.market) {
    subscribeWebSocket()
  }
})

// 组件卸载时清理连接
onUnmounted(() => {
  unsubscribeWebSocket()
})
</script>

<style scoped>
.real-time-quote-card {
  padding: 20px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.real-time-quote-card:hover {
  box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.15);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.symbol-info .symbol {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin-right: 8px;
}

.symbol-info .name {
  font-size: 14px;
  color: #606266;
}

.connection-status {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.price-section {
  margin-bottom: 20px;
}

.current-price {
  display: flex;
  align-items: baseline;
  margin-bottom: 16px;
}

.price {
  font-size: 28px;
  font-weight: bold;
  margin-right: 12px;
  transition: all 0.3s;
}

.price.positive {
  color: #f56c6c;
}

.price.negative {
  color: #67c23a;
}

.price.neutral {
  color: #909399;
}

.change {
  font-size: 16px;
}

.change.positive {
  color: #f56c6c;
}

.change.negative {
  color: #67c23a;
}

.change.neutral {
  color: #909399;
}

.price-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
}

.label {
  color: #606266;
  font-size: 14px;
}

.value {
  color: #303133;
  font-weight: 500;
}

.trade-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.loading-state,
.error-state,
.no-data {
  padding: 20px;
  text-align: center;
}

.retry-section {
  margin-top: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 768px) {
  .price-details,
  .trade-info {
    grid-template-columns: 1fr;
  }
  
  .controls {
    flex-direction: column;
    gap: 12px;
  }
  
  .price {
    font-size: 24px;
  }
}
</style>