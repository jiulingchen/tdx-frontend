<template>
  <div class="real-time-quote-card" :class="{ 'loading': loading, 'error': error }">
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="3" animated />
    </div>
    
    <div v-else-if="error" class="error-state">
      <el-alert :title="error" type="error" show-icon />
      <div v-if="error && typeof error === 'string' && error.includes('回退到HTTP')" class="fallback-message">
        <p>系统已自动切换到HTTP轮询模式，数据更新可能会有延迟。</p>
      </div>
    </div>
    
    <div v-else-if="quoteData" class="quote-content">
      <div class="card-header">
        <div class="symbol-info">
          <div class="symbol-main">
            <span class="symbol">{{ quoteData.symbol }}</span>
            <span class="name">{{ quoteData.name }}</span>
          </div>
        </div>
        <div class="market-tag">
          <el-tag :type="quoteData.market === 'SH' ? 'success' : 'warning'" class="market">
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
      
      <div class="volume-section">
        <div class="volume-row">
          <div class="info-item">
            <span class="label">成交量:</span>
            <span class="value">{{ formatVolume(quoteData.volume) }}</span>
          </div>
          <div class="info-item">
            <span class="label">成交额:</span>
            <span class="value">{{ formatTurnover(quoteData.turnover) }}</span>
          </div>
        </div>
        <div class="timestamp-row">
          <span class="timestamp">更新时间: {{ formatUpdateTime(quoteData.updateTime) }}</span>
        </div>
      </div>
      
      <!-- 添加刷新控制按钮 -->
      <div v-if="props.showRefreshControls" class="refresh-controls">
        <el-button @click="handleRefresh" size="small" type="primary">刷新</el-button>
        <el-button @click="toggleAutoRefresh(false)" size="small">暂停自动刷新</el-button>
        <el-button @click="toggleAutoRefresh(true)" size="small">启用自动刷新</el-button>
      </div>
    </div>
    
    <div v-else class="no-data">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'
import { useRealTimeQuoteWithWs } from '@/components/Common/RealTimeQuote/useRealTimeQuoteWithWs'
import type { RealTimeQuoteProps, RealTimeQuoteData } from './types.ts'

const props = withDefaults(defineProps<RealTimeQuoteProps>(), {
  autoRefreshInterval: 5000,
  showRefreshControls: false,
  priceDecimals: 2
})

const emit = defineEmits<{
  (e: 'update:quote', quote: RealTimeQuoteData): void
}>()

// 使用支持WebSocket的实时报价组合式函数
const {
  quoteData,
  loading,
  error,
  priceChangeClass,
  priceAnimationClass,
  formatNumber,
  formatChange,
  formatChangePercent,
  formatVolume,
  formatTurnover,
  formatUpdateTime,
  toggleAutoRefresh,
  refreshQuote
} = useRealTimeQuoteWithWs(props)

// 处理手动刷新
const handleRefresh = () => {
  refreshQuote()
}

// 监听报价数据变化并触发事件
watch(quoteData, (newQuote) => {
  if (newQuote) {
    emit('update:quote', newQuote)
  }
}, { immediate: true })

// 组件挂载时开始订阅
onMounted(() => {
  // 确保在组件挂载后开始WebSocket订阅
  console.log('RealTimeQuoteCard mounted, starting subscription')
})

// 组件卸载时取消订阅
onUnmounted(() => {
  // 取消WebSocket订阅
  console.log('RealTimeQuoteCard unmounted, unsubscribing')
})
</script>

<style scoped>
@import '@/assets/styles/components/TrulyUnifiedRealTimeQuoteCard.css';

/* 覆盖统一样式中需要调整的部分 */
.real-time-quote-card {
  padding: 28px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(14px);
  margin: 6px;
}

.real-time-quote-card:hover {
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
  border-color: rgba(149, 212, 117, 0.4);
}

/* 确保股票代码和名称在第一行靠左显示 */
.card-header {
  display: flex !important;
  justify-content: flex-start !important;
  align-items: center !important;
  gap: 15px !important;
  padding-bottom: 16px !important;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8) !important;
  margin-bottom: 6px !important;
}

.symbol-info {
  flex-grow: 1;
  text-align: left;
}

.symbol-main {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.symbol {
  font-size: 28px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 1px;
  text-align: left;
}

.name {
  font-size: 18px;
  font-weight: 600;
  color: #606266;
  text-align: left;
}

/* 成交量和成交额在一行显示 */
.volume-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  background: rgba(245, 247, 250, 0.8);
  border-radius: 12px;
  border: 1px solid rgba(228, 231, 237, 0.6);
}

.volume-row {
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex: 1;
  padding: 8px 0;
}

/* 更新时间单独一行居中显示 */
.timestamp-row {
  display: flex;
  justify-content: center;
  padding-top: 15px;
  border-top: 1px dashed rgba(228, 231, 237, 0.8);
  margin-top: 10px;
}

.timestamp {
  text-align: center !important;
  color: #c0c4cc !important;
  font-size: 14px !important;
  font-weight: 500 !important;
}

/* 确保价格颜色符合金融行业标准，避免渐变背景造成的蒙板效果 */
.price.positive {
  color: #f56c6c !important;
  background: transparent !important;
  -webkit-background-clip: unset !important;
  background-clip: unset !important;
}

.price.negative {
  color: #67c23a !important;
  background: transparent !important;
  -webkit-background-clip: unset !important;
  background-clip: unset !important;
}

.price.neutral {
  color: #909399 !important;
  background: transparent !important;
  -webkit-background-clip: unset !important;
  background-clip: unset !important;
}

.change.positive {
  color: #f56c6c !important;
  background: transparent !important;
  border-color: rgba(245, 108, 108, 0.4) !important;
}

.change.negative {
  color: #67c23a !important;
  background: transparent !important;
  border-color: rgba(103, 194, 58, 0.4) !important;
}

.change.neutral {
  color: #909399 !important;
  background: transparent !important;
  border-color: rgba(144, 147, 153, 0.4) !important;
}

.refresh-controls {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

@media (max-width: 768px) {
  .price-details,
  .volume-section {
    grid-template-columns: 1fr;
  }
  
  .price {
    font-size: 36px;
  }
  
  .price-section {
    padding: 24px;
  }
  
  .refresh-controls {
    flex-direction: column;
    align-items: center;
  }
  
  /* 在移动端，成交量和成交额也保持在一行 */
  .volume-row {
    flex-direction: row;
  }
  
  .info-item {
    flex: 1;
  }
  
  .timestamp-row {
    padding-top: 12px;
    margin-top: 8px;
  }
  
  /* 移动端股票代码和名称样式优化 */
  .symbol {
    font-size: 26px;
  }
  
  .name {
    font-size: 17px;
  }
}
</style>