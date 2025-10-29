<template>
  <div class="real-time-quote-card" :class="{ 'loading': loading, 'error': error }">
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="3" animated />
    </div>
    
    <div v-else-if="error" class="error-state">
      <el-alert :title="error" type="error" show-icon />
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
import { onMounted, onUnmounted, watch } from 'vue'
import { useRealTimeQuoteWs } from '@/components/Common/RealTimeQuote/useRealTimeQuoteWs'
import type { RealTimeQuoteProps, RealTimeQuoteData } from './types'

const props = withDefaults(defineProps<RealTimeQuoteProps>(), {
  autoRefreshInterval: 5000,
  showRefreshControls: true,
  priceDecimals: 2
})

const emit = defineEmits<{
  (e: 'update:quote', quote: RealTimeQuoteData): void
}>()

// 使用WebSocket的实时报价组合式函数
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
} = useRealTimeQuoteWs(props)

// 监听报价数据变化并触发事件
watch(quoteData, (newQuote) => {
  if (newQuote) {
    emit('update:quote', newQuote)
  }
}, { immediate: true })

// 组件挂载时开始订阅
onMounted(() => {
  if (props.symbol && props.market) {
    // 开始WebSocket订阅
  }
})

// 组件卸载时取消订阅
onUnmounted(() => {
  // 取消WebSocket订阅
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