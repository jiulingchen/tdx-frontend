<template>
  <div class="cb-real-time-quote-card">
    <div v-if="quoteData && !loading" class="quote-content">
      <div class="quote-header">
        <div class="symbol-info">
          <span class="symbol">{{ quoteData.symbol }}</span>
          <span class="name">{{ quoteData.name }}</span>
        </div>
        <div class="update-time">{{ quoteData.updateTime }}</div>
      </div>
      
      <div class="price-info">
        <div class="current-price">
          <span class="label">最新价</span>
          <span class="value" :class="quoteData.change >= 0 ? 'up' : 'down'">
            {{ quoteData.lastPrice.toFixed(3) }}
          </span>
        </div>
        
        <div class="price-change">
          <div class="change-item">
            <span class="label">涨跌额</span>
            <span class="value" :class="quoteData.change >= 0 ? 'up' : 'down'">
              {{ quoteData.change >= 0 ? '+' : '' }}{{ quoteData.change.toFixed(3) }}
            </span>
          </div>
          <div class="change-item">
            <span class="label">涨跌幅</span>
            <span class="value" :class="quoteData.changePercent >= 0 ? 'up' : 'down'">
              {{ quoteData.changePercent >= 0 ? '+' : '' }}{{ quoteData.changePercent.toFixed(2) }}%
            </span>
          </div>
        </div>
      </div>
      
      <div class="quote-details">
        <div class="detail-row">
          <div class="detail-item">
            <span class="label">开盘价</span>
            <span class="value">{{ quoteData.open.toFixed(3) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">最高价</span>
            <span class="value high">{{ quoteData.high.toFixed(3) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">最低价</span>
            <span class="value low">{{ quoteData.low.toFixed(3) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">昨收价</span>
            <span class="value">{{ quoteData.prevClose.toFixed(3) }}</span>
          </div>
        </div>
        
        <div class="detail-row">
          <div class="detail-item">
            <span class="label">成交量</span>
            <span class="value">{{ formatVolume(quoteData.volume) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">成交额</span>
            <span class="value">{{ formatTurnover(quoteData.turnover) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">正股价格</span>
            <span class="value">{{ quoteData.underlyingPrice.toFixed(2) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">正股涨跌</span>
            <span class="value" :class="quoteData.underlyingChangePercent >= 0 ? 'up' : 'down'">
              {{ quoteData.underlyingChangePercent >= 0 ? '+' : '' }}{{ quoteData.underlyingChangePercent.toFixed(2) }}%
            </span>
          </div>
        </div>
        
        <div class="detail-row">
          <div class="detail-item">
            <span class="label">转股溢价率</span>
            <span class="value" :class="quoteData.conversionPremium >= 0 ? 'up' : 'down'">
              {{ quoteData.conversionPremium.toFixed(2) }}%
            </span>
          </div>
          <div class="detail-item">
            <span class="label">债券收益率</span>
            <span class="value" :class="quoteData.bondYield >= 0 ? 'up' : 'down'">
              {{ quoteData.bondYield.toFixed(2) }}%
            </span>
          </div>
          <div class="detail-item">
            <span class="label">隐含波动率</span>
            <span class="value">{{ quoteData.impliedVolatility.toFixed(2) }}%</span>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else-if="loading" class="loading">
      <el-skeleton :rows="5" animated />
    </div>
    
    <div v-else class="no-data">
      <el-empty description="暂无行情数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { CbApiService } from '@/modules/cb/cbApiService'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  autoRefreshInterval?: number
}>()

const quoteData = ref<ConvertibleBondQuote | null>(null)
const loading = ref(false)
let refreshTimer: number | null = null

// 格式化成交量
const formatVolume = (volume: number): string => {
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
}

// 格式化成交额
const formatTurnover = (turnover: number): string => {
  if (turnover >= 100000000) {
    return `${(turnover / 100000000).toFixed(2)}亿`
  } else if (turnover >= 10000) {
    return `${(turnover / 10000).toFixed(2)}万`
  }
  return turnover.toString()
}

const fetchQuote = async () => {
  if (!props.symbol || !props.market) return
  
  try {
    loading.value = true
    const response = await CbApiService.quote.getQuote({
      symbol: props.symbol,
      market: props.market
    })
    
    if (response.success && response.data) {
      quoteData.value = response.data
    }
  } catch (error) {
    console.error('获取可转债行情失败:', error)
  } finally {
    loading.value = false
  }
}

// 开始自动刷新
const startAutoRefresh = () => {
  if (props.autoRefreshInterval && props.autoRefreshInterval > 0) {
    refreshTimer = window.setInterval(() => {
      fetchQuote()
    }, props.autoRefreshInterval)
  }
}

// 停止自动刷新
const stopAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
}

// 监听参数变化，重新获取数据
watch(() => [props.symbol, props.market], () => {
  stopAutoRefresh()
  fetchQuote()
  startAutoRefresh()
}, { immediate: true })

// 组件挂载时启动自动刷新
onMounted(() => {
  startAutoRefresh()
})

// 组件卸载时停止自动刷新
onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.cb-real-time-quote-card {
  padding: 20px;
}

.quote-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.symbol-info .symbol {
  font-size: 18px;
  font-weight: bold;
  margin-right: 10px;
}

.symbol-info .name {
  color: #909399;
}

.update-time {
  font-size: 12px;
  color: #909399;
}

.price-info {
  margin-bottom: 20px;
}

.current-price {
  display: flex;
  align-items: baseline;
  margin-bottom: 10px;
}

.current-price .label {
  font-size: 14px;
  color: #606266;
  margin-right: 10px;
}

.current-price .value {
  font-size: 24px;
  font-weight: bold;
}

.price-change {
  display: flex;
  gap: 20px;
}

.change-item .label {
  font-size: 12px;
  color: #606266;
  margin-right: 5px;
}

.change-item .value {
  font-size: 14px;
  font-weight: bold;
}

.quote-details {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
}

.detail-item {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.detail-item .label {
  font-size: 12px;
  color: #606266;
  margin-bottom: 3px;
}

.detail-item .value {
  font-size: 14px;
  font-weight: 500;
}

.detail-item .value.up {
  color: #f56c6c;
}

.detail-item .value.down {
  color: #409eff;
}

.detail-item .value.high {
  color: #f56c6c;
}

.detail-item .value.low {
  color: #409eff;
}

.loading {
  padding: 20px;
}

.no-data {
  padding: 40px 0;
  text-align: center;
}
</style>