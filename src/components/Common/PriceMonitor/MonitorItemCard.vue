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
  autoRefreshInterval: 30000, // 增加到30秒，避免过于频繁的请求
  isCbMode: false // 默认为股票模式
})

const emit = defineEmits<{
  (e: 'remove', symbol: string): void
}>()

// 根据模式选择不同的数据源
const marketStore = useQuoteStore()
const cbQuote = props.isCbMode ? useCbQuote(props.symbol, props.market, { 
  autoRefreshInterval: props.autoRefreshInterval,
  maxRetries: 2 
}) : null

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
  return marketStore.quotes[key] || null;
})

// 格式化价格
const formatPrice = computed(() => {
  if (!quoteData.value) return '--'
  
  if (props.isCbMode && 'lastPrice' in quoteData.value) {
    // 可转债数据
    const cbQuote = quoteData.value as ConvertibleBondQuote
    const lastPrice = cbQuote.lastPrice
    if (typeof lastPrice === 'number' && !isNaN(lastPrice)) {
      return lastPrice.toFixed(2)
    }
    return '--'
  } else if (!props.isCbMode && 'last' in quoteData.value) {
    // 股票数据
    const stockQuote = quoteData.value as Quote
    const last = stockQuote.last
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' ? parseFloat(last) : last
    if (typeof lastNum === 'number' && !isNaN(lastNum)) {
      return lastNum.toFixed(2)
    }
    return '--'
  }
  return '--'
})

// 格式化涨跌幅
const formatChange = computed(() => {
  if (!quoteData.value) return '--'
  
  let changePercent = 0
  if (props.isCbMode && 'changePercent' in quoteData.value) {
    // 可转债数据
    const cbQuote = quoteData.value as ConvertibleBondQuote
    const changePercentValue = cbQuote.changePercent
    if (typeof changePercentValue === 'number' && !isNaN(changePercentValue)) {
      changePercent = changePercentValue
    }
  } else if (!props.isCbMode && 'last' in quoteData.value && ('pre_close' in quoteData.value || 'prevClose' in quoteData.value)) {
    // 股票数据
    const stockQuote = quoteData.value as Quote
    const last = stockQuote.last
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' ? parseFloat(last) : last
    // 处理可能的不同字段名
    const preClose = 'pre_close' in stockQuote ? stockQuote.pre_close : (stockQuote as any).prevClose
    const preCloseNum = typeof preClose === 'string' ? parseFloat(preClose) : preClose
    
    if (typeof lastNum === 'number' && typeof preCloseNum === 'number' && 
        !isNaN(lastNum) && !isNaN(preCloseNum) && preCloseNum !== 0) {
      changePercent = ((lastNum - preCloseNum) / preCloseNum * 100)
    }
  }
  
  const sign = changePercent > 0 ? '+' : ''
  return `${sign}${changePercent.toFixed(2)}%`
})

// 格式化涨跌额
const formatChangeAmount = computed(() => {
  if (!quoteData.value) return '--'
  
  let change = 0
  if (props.isCbMode && 'change' in quoteData.value) {
    // 可转债数据
    const cbQuote = quoteData.value as ConvertibleBondQuote
    const changeValue = cbQuote.change
    if (typeof changeValue === 'number' && !isNaN(changeValue)) {
      change = changeValue
    }
  } else if (!props.isCbMode && 'last' in quoteData.value && ('pre_close' in quoteData.value || 'prevClose' in quoteData.value)) {
    // 股票数据
    const stockQuote = quoteData.value as Quote
    const last = stockQuote.last
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' ? parseFloat(last) : last
    // 处理可能的不同字段名
    const preClose = 'pre_close' in stockQuote ? stockQuote.pre_close : (stockQuote as any).prevClose
    const preCloseNum = typeof preClose === 'string' ? parseFloat(preClose) : preClose
    
    if (typeof lastNum === 'number' && typeof preCloseNum === 'number' && 
        !isNaN(lastNum) && !isNaN(preCloseNum)) {
      change = lastNum - preCloseNum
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
    const volumeValue = quoteData.value.volume
    if (typeof volumeValue === 'number' && !isNaN(volumeValue)) {
      volume = volumeValue
    } else if (typeof volumeValue === 'string') {
      volume = parseFloat(volumeValue) || 0
    }
  }
  
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
})

// 获取股票名称
const stockName = computed(() => {
  if (!quoteData.value) return ''
  
  if ('name' in quoteData.value) {
    return (quoteData.value as any).name || ''
  }
  return ''
})

// 格式化更新时间
const formatUpdateTime = computed(() => {
  if (!quoteData.value) return '--'
  
  let updateTime = ''
  if ('updateTime' in quoteData.value) {
    updateTime = (quoteData.value as any).updateTime || ''
  } else if ('timestamp' in quoteData.value) {
    updateTime = (quoteData.value as any).timestamp || ''
  } else if ('time' in quoteData.value) {
    updateTime = (quoteData.value as any).time || ''
  }
  
  if (updateTime) {
    // 尝试解析时间戳
    const date = new Date(updateTime)
    if (!isNaN(date.getTime())) {
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).replace(/\//g, '-').replace(',', '')
    }
  }
  
  return '--'
})

// 价格变化类名计算
const priceChangeClass = computed(() => {
  if (!quoteData.value) return 'neutral'
  
  let changeValue = 0
  if (props.isCbMode && 'lastPrice' in quoteData.value) {
    // 可转债数据
    const cbQuote = quoteData.value as ConvertibleBondQuote
    const change = cbQuote.change
    if (typeof change === 'number' && !isNaN(change)) {
      changeValue = change
    }
  } else if (!props.isCbMode && 'last' in quoteData.value && ('pre_close' in quoteData.value || 'prevClose' in quoteData.value)) {
    // 股票数据
    const stockQuote = quoteData.value as Quote
    const last = stockQuote.last
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' ? parseFloat(last) : last
    // 处理可能的不同字段名
    const preClose = 'pre_close' in stockQuote ? stockQuote.pre_close : (stockQuote as any).prevClose
    const preCloseNum = typeof preClose === 'string' ? parseFloat(preClose) : preClose
    
    if (typeof lastNum === 'number' && typeof preCloseNum === 'number' && 
        !isNaN(lastNum) && !isNaN(preCloseNum)) {
      changeValue = lastNum - preCloseNum
    }
  }
  
  if (changeValue > 0) return 'positive'
  if (changeValue < 0) return 'negative'
  return 'neutral'
})

// 获取报价数据
const fetchQuote = async () => {
  if (props.isCbMode && cbQuote) {
    await cbQuote.fetchQuote()
  } else {
    // 股票模式保持原有逻辑
    try {
      await marketStore.fetchQuote(props.symbol, props.market)
    } catch (error: any) {
      // 忽略请求取消错误，这是正常现象
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        return;
      }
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
  // 先清除现有的定时器
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
  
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
  // 延迟执行第一次数据获取，避免与其他初始化操作冲突
  setTimeout(() => {
    fetchQuote()
  }, 100);
  
  // 延迟启动自动刷新，确保第一次手动获取完成
  setTimeout(() => {
    startAutoRefresh()
  }, 500);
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
  // 添加防抖，避免过于频繁的请求
  setTimeout(() => {
    fetchQuote()
  }, 100);
}, { immediate: false }) // 改为不立即执行，避免与onMounted冲突

// 监听store中的数据变化
watch(() => marketStore.quotes[`${props.symbol}:${props.market}`], () => {
}, { immediate: true })
</script>

<template>
  <el-card class="monitor-item-card" shadow="hover">
    <div class="card-content">
      <div class="header">
        <div class="symbol-info">
          <span class="symbol">{{ symbol }}</span>
          <!-- 显示股票名称 -->
          <span v-if="stockName" class="stock-name">{{ stockName }}</span>
          <el-tag :type="market === 'SH' ? 'success' : 'warning'" size="small">
            {{ market === 'SH' ? '沪市' : '深市' }}
          </el-tag>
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
          <span class="price" :class="priceChangeClass">{{ formatPrice }}</span>
          <span class="change" :class="priceChangeClass">{{ formatChange }}</span>
        </div>
        <div class="other-info">
          <span>涨跌: {{ formatChangeAmount }}</span>
          <span>成交量: {{ formatVolume }}</span>
        </div>
        <!-- 显示更新时间 -->
        <div class="update-time">
          <span>更新时间: {{ formatUpdateTime }}</span>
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

<style scoped>
.monitor-item-card {
  margin-bottom: 16px;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.symbol-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.symbol {
  font-weight: bold;
  font-size: 16px;
}

.stock-name {
  font-size: 14px;
  color: #606266;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.price {
  font-size: 24px;
  font-weight: bold;
}

.change {
  font-size: 16px;
}

.other-info {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #606266;
}

.update-time {
  font-size: 12px;
  color: #909399;
  text-align: right;
  margin-top: 4px;
}

.loading-state {
  min-height: 80px;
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
}

.error-icon {
  font-size: 24px;
}

.error-text {
  font-size: 14px;
  text-align: center;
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
</style>
