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
      <div class="refresh-controls">
        <el-button 
          size="small" 
          :icon="Refresh" 
          @click="refreshQuote"
          :loading="loading"
          :disabled="loading"
        >
          刷新
        </el-button>
        <el-switch
          v-model="autoRefresh"
          active-text="自动"
          inactive-text="手动"
          @change="toggleAutoRefresh"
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
          <span class="price" :class="priceChangeClass">{{ formatPrice(quote.last) }}</span>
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
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import { useMarketStore } from '../stores/market'
import type { Quote } from '../api/market'

interface Props {
  symbol: string
  market?: 'SH' | 'SZ'
  autoRefreshInterval?: number
  showRefreshControls?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  market: 'SZ',
  autoRefreshInterval: 5000,
  showRefreshControls: true
})

const marketStore = useMarketStore()

// 响应式状态
const loading = ref(false)
const error = ref<string | null>(null)
const autoRefresh = ref(true)
const refreshTimer = ref<number | null>(null)
const stockName = ref<string>('')

// 计算属性
const quote = computed<Quote | undefined>(() => marketStore.getQuote(props.symbol) ?? undefined)
const displayName = computed(() => quote.value?.name || stockName.value)
const priceChangeClass = computed(() => {
  if (!quote.value) return ''
  const change = quote.value.last - quote.value.pre_close
  return change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral'
})

// 方法
const fetchStockName = async () => {
  try {
    if (quote.value?.name) {
      stockName.value = quote.value.name
      return
    }
    // 从市场数据中查找股票名称
    const stockList = marketStore.stockList
    const stock = stockList.find(item => item.symbol === props.symbol)
    if (stock) {
      stockName.value = stock.name
    } else {
      // 如果本地没有找到，尝试从API获取
      await marketStore.fetchStockList(props.market)
      const updatedStockList = marketStore.stockList
      const updatedStock = updatedStockList.find(item => item.symbol === props.symbol)
      if (updatedStock) {
        stockName.value = updatedStock.name
      }
    }
  } catch (err) {
    console.warn('获取股票名称失败:', err)
  }
}

const fetchQuote = async () => {
  try {
    loading.value = true
    error.value = null
    await marketStore.fetchQuote(props.symbol, props.market)
  } catch (err: any) {
    error.value = err.message || '获取报价失败'
  } finally {
    loading.value = false
  }
}

const refreshQuote = () => {
  fetchQuote()
}

const toggleAutoRefresh = (enabled: boolean) => {
  if (enabled) {
    startAutoRefresh()
  } else {
    stopAutoRefresh()
  }
}

const startAutoRefresh = () => {
  if (refreshTimer.value) return
  
  refreshTimer.value = setInterval(() => {
    if (autoRefresh.value) {
      fetchQuote()
    }
  }, props.autoRefreshInterval)
}

const stopAutoRefresh = () => {
  if (refreshTimer.value) {
    clearInterval(refreshTimer.value)
    refreshTimer.value = null
  }
}

// 格式化方法
const formatPrice = (price: number): string => {
  return price.toFixed(2)
}

const formatChange = (change: number): string => {
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(2)}`
}

const formatChangePercent = (current: number, previous: number): string => {
  if (previous === 0) return '0.00%'
  const percent = ((current - previous) / previous) * 100
  const sign = percent > 0 ? '+' : ''
  return `${sign}${percent.toFixed(2)}%`
}

const formatVolume = (volume: number): string => {
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
}

const formatAmount = (amount: number): string => {
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(2)}亿`
  } else if (amount >= 10000) {
    return `${(amount / 10000).toFixed(2)}万`
  }
  return amount.toFixed(2)
}

const formatTimestamp = (timestamp: string): string => {
  try {
    const date = new Date(timestamp)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch {
    return timestamp
  }
}

// 生命周期
onMounted(async () => {
  await fetchQuote()
  await fetchStockName()
  if (props.showRefreshControls && autoRefresh.value) {
    startAutoRefresh()
  }
})

onUnmounted(() => {
  stopAutoRefresh()
})

// 监听symbol变化
watch(() => props.symbol, async () => {
  await fetchQuote()
  await fetchStockName()
})
</script>

<style scoped>
.real-time-quote-card {
  border-radius: 12px;
  padding: 16px;
  background: #ffffff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.symbol-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.symbol-main {
  display: flex;
  align-items: center;
  gap: 8px;
}

.symbol {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
}

.market {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
}

.market.SH {
  background: #ecf5ff;
  color: #409eff;
}

.market.SZ {
  background: #fdf6ec;
  color: #e6a23c;
}

.stock-name-inline {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.refresh-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quote-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.price-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.current-price {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.price {
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
}

.change {
  font-size: 16px;
  font-weight: 500;
}

.price.positive, .change.positive {
  color: #f56c6c;
}

.price.negative, .change.negative {
  color: #67c23a;
}

.loading-state, .error-state, .no-data {
  padding: 16px 0;
}
</style>
