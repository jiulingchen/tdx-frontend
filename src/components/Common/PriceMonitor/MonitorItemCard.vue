<template>
  <el-card class="monitor-item-card" shadow="hover">
    <div class="card-content">
      <div class="header">
        <div class="symbol-info">
          <span class="symbol">{{ symbol }}</span>
          <el-tag :type="market === 'SH' ? 'success' : 'warning'" size="small">
            {{ market === 'SH' ? '沪市' : '深市' }}
          </el-tag>
          <el-tag v-if="isCbMode" type="primary" size="small">可转债</el-tag>
        </div>
        <el-button
          type="danger"
          size="small"
          circle
          @click="handleRemove"
        >
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
      
      <div v-if="quoteData" class="quote-info">
        <div class="price-row">
          <span class="price" :class="priceChangeClass">
            {{ formatPrice }}
          </span>
          <span class="change" :class="priceChangeClass">
            {{ formatChange }}
          </span>
        </div>
        <div class="other-info">
          <span>涨跌: {{ formatChangeAmount }}</span>
          <span>成交量: {{ formatVolume }}</span>
        </div>
      </div>
      
      <div v-else class="loading-state">
        <el-skeleton v-if="loading" :rows="2" animated />
        <div v-else-if="error" class="error-state">
          <el-icon class="error-icon"><Warning /></el-icon>
          <span class="error-text">{{ error }}</span>
          <el-button size="small" type="primary" @click="retryFetch" link>重试</el-button>
        </div>
        <div v-else class="error-state">
          <el-icon class="error-icon"><Warning /></el-icon>
          <span>数据加载失败</span>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { Close, Warning } from '@element-plus/icons-vue'
import { useQuoteStore } from '@/modules/market/quoteStore'
import { useCbQuote } from './useCbQuote'
import type { Schemas } from '@/types/generated/api-types'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

interface Props {
  symbol: string
  market: 'SH' | 'SZ'
  autoRefreshInterval?: number
  isCbMode?: boolean // 添加可转债模式标志
}

const props = withDefaults(defineProps<Props>(), {
  autoRefreshInterval: 15000, // 增加到15秒，避免过于频繁的请求
  isCbMode: false // 默认为股票模式
})

const emit = defineEmits<{
  (e: 'remove', symbol: string): void
}>()

// 根据模式选择不同的数据源
const marketStore = useQuoteStore()
const cbQuote = props.isCbMode ? useCbQuote(props.symbol, props.market, { maxRetries: 2 }) : null

// 响应式状态
const loading = computed(() => {
  if (props.isCbMode && cbQuote) {
    return cbQuote.loading.value
  }
  // 股票模式下检查marketStore中的加载状态
  const key = `${props.symbol}:${props.market}`;
  return marketStore.loading[key] || false
})

const error = computed(() => {
  if (props.isCbMode && cbQuote) {
    return cbQuote.error.value
  }
  // 股票模式下检查marketStore中的错误状态
  const key = `${props.symbol}:${props.market}`;
  return marketStore.errors[key] || null
})

const quoteData = computed(() => {
  if (props.isCbMode && cbQuote) {
    return cbQuote.quote.value
  }
  // 股票模式下从marketStore获取数据
  const key = `${props.symbol}:${props.market}`;
  return marketStore.quotes[key] || null
})

// 价格变化类名计算
const priceChangeClass = computed(() => {
  if (!quoteData.value) return 'neutral'
  
  let changeValue = 0
  if ('lastPrice' in quoteData.value) {
    // 可转债数据
    const cbQuote = quoteData.value as ConvertibleBondQuote
    changeValue = cbQuote.change || 0
  } else if ('last' in quoteData.value) {
    // 股票数据
    const stockQuote = quoteData.value as Quote
    changeValue = stockQuote.last - stockQuote.pre_close
  }
  
  if (changeValue > 0) return 'positive'
  if (changeValue < 0) return 'negative'
  return 'neutral'
})

// 格式化价格
const formatPrice = computed(() => {
  if (!quoteData.value) return '--'
  
  if ('lastPrice' in quoteData.value) {
    // 可转债数据
    const cbQuote = quoteData.value as ConvertibleBondQuote
    const lastPrice = cbQuote.lastPrice
    if (typeof lastPrice === 'number') {
      return lastPrice.toFixed(2)
    }
    return '--'
  } else if ('last' in quoteData.value) {
    // 股票数据
    const stockQuote = quoteData.value as Quote
    const last = stockQuote.last
    if (typeof last === 'number') {
      return last.toFixed(2)
    }
    return '--'
  }
  return '--'
})

// 格式化涨跌幅
const formatChange = computed(() => {
  if (!quoteData.value) return '--'
  
  let changePercent = 0
  if ('changePercent' in quoteData.value) {
    // 可转债数据
    const cbQuote = quoteData.value as ConvertibleBondQuote
    const changePercentValue = cbQuote.changePercent
    if (typeof changePercentValue === 'number') {
      changePercent = changePercentValue
    }
  } else if ('last' in quoteData.value && 'pre_close' in quoteData.value) {
    // 股票数据
    const stockQuote = quoteData.value as Quote
    const last = stockQuote.last
    const preClose = stockQuote.pre_close
    if (typeof last === 'number' && typeof preClose === 'number' && preClose !== 0) {
      changePercent = ((last - preClose) / preClose * 100)
    }
  }
  
  const sign = changePercent > 0 ? '+' : ''
  return `${sign}${changePercent.toFixed(2)}%`
})

// 格式化涨跌额
const formatChangeAmount = computed(() => {
  if (!quoteData.value) return '--'
  
  let change = 0
  if ('change' in quoteData.value) {
    // 可转债数据
    const cbQuote = quoteData.value as ConvertibleBondQuote
    const changeValue = cbQuote.change
    if (typeof changeValue === 'number') {
      change = changeValue
    }
  } else if ('last' in quoteData.value && 'pre_close' in quoteData.value) {
    // 股票数据
    const stockQuote = quoteData.value as Quote
    const last = stockQuote.last
    const preClose = stockQuote.pre_close
    if (typeof last === 'number' && typeof preClose === 'number') {
      change = last - preClose
    }
  }
  
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(2)}`
})

// 格式化成交量
const formatVolume = computed(() => {
  if (!quoteData.value) return '--'
  
  let volume = 0
  if ('volume' in quoteData.value) {
    // 可转债数据
    const cbQuote = quoteData.value as ConvertibleBondQuote
    const volumeValue = cbQuote.volume
    if (typeof volumeValue === 'number') {
      volume = volumeValue
    }
  } else if ('volume' in quoteData.value) {
    // 股票数据
    const stockQuote = quoteData.value as Quote
    const volumeValue = stockQuote.volume
    if (typeof volumeValue === 'number') {
      volume = volumeValue
    }
  }
  
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
})

// 获取报价数据
const fetchQuote = async () => {
  if (props.isCbMode && cbQuote) {
    console.log('[MonitorItemCard] 使用可转债API获取数据:', props.symbol, props.market);
    await cbQuote.fetchQuote()
  } else {
    console.log('[MonitorItemCard] 使用股票API获取数据:', props.symbol, props.market);
    // 股票模式保持原有逻辑
    try {
      await marketStore.fetchQuote(props.symbol, props.market)
    } catch (error: any) {
      // 忽略请求取消错误，这是正常现象
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        console.log('[MonitorItemCard] 股票数据请求被取消:', props.symbol);
        return;
      }
      // 其他错误记录日志
      console.error('[MonitorItemCard] 获取股票数据失败:', error)
    }
  }
}

// 重试获取数据
const retryFetch = () => {
  fetchQuote()
}

// 处理移除事件
const handleRemove = () => {
  emit('remove', props.symbol)
}

// 自动刷新定时器
let refreshInterval: number | null = null

const startAutoRefresh = () => {
  if (refreshInterval) return
  refreshInterval = window.setInterval(() => {
    fetchQuote()
  }, props.autoRefreshInterval)
}

const stopAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
}

// 组件挂载时获取数据并启动自动刷新
onMounted(() => {
  console.log('[MonitorItemCard] 组件挂载，开始获取数据');
  fetchQuote()
  startAutoRefresh()
})

// 组件卸载时停止自动刷新
onUnmounted(() => {
  stopAutoRefresh()
  
  // 取消正在进行的请求
  if (!props.isCbMode) {
    // 股票模式下取消请求
    marketStore.invalidateSymbol(props.symbol, props.market)
  }
})

// 监听props变化
watch(() => [props.symbol, props.market], () => {
  fetchQuote()
})
</script>

<style scoped>
.monitor-item-card {
  border-radius: 12px;
  border: 1px solid #ebeef5;
  transition: all 0.3s ease;
}

.monitor-item-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-content {
  padding: 16px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.symbol-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.symbol {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.quote-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-size: 20px;
  font-weight: 700;
}

.change {
  font-size: 14px;
  font-weight: 500;
}

.other-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

.positive {
  color: #f56c6c;
}

.negative {
  color: #67c23a;
}

.neutral {
  color: #909399;
}

.loading-state {
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #f56c6c;
  text-align: center;
}

.error-icon {
  font-size: 24px;
}

.error-text {
  font-size: 12px;
  max-width: 200px;
  word-wrap: break-word;
}
</style>