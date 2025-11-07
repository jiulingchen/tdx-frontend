<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch, ref } from 'vue'
import { Close, Warning } from '@element-plus/icons-vue'
import type { Schemas } from '@/types/generated/api-types'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'

// 使用动态导入获取 useCbQuote，避免直接依赖
let useCbQuote: any = null

// 初始化 useCbQuote（通过动态导入，避免直接依赖）
onMounted(async () => {
  const useCbQuoteModule = await import('./useCbQuote').catch(() => null)
  if (useCbQuoteModule?.useCbQuote) {
    useCbQuote = useCbQuoteModule.useCbQuote
  }
})

// 使用API生成的Quote类型
type Quote = Schemas.Quote

interface Props {
  symbol: string
  market: 'SH' | 'SZ'
  autoRefreshInterval?: number
  isCbMode?: boolean // 添加可转债模式标志
  isEtfMode?: boolean // 新增ETF标志
}

const props = withDefaults(defineProps<Props>(), {
  autoRefreshInterval: 30000, // 增加到30秒，避免过于频繁的请求
  isCbMode: false, // 默认为股票模式
  isEtfMode: false
})

const emit = defineEmits<{
  (e: 'remove', symbol: string): void
}>()

// 使用动态导入获取 stores，避免直接依赖
const useQuoteStoreResult = ref<any>(null)
const useEtfQuoteStoreResult = ref<any>(null)

// 初始化 stores（通过动态导入，避免直接依赖）
onMounted(async () => {
  if (!props.isEtfMode) {
    const quoteStoreModule = await import('@/modules/market/quoteStore').catch(() => null)
    if (quoteStoreModule?.useQuoteStore) {
      useQuoteStoreResult.value = quoteStoreModule.useQuoteStore()
    }
  } else {
    const etfQuoteStoreModule = await import('@/modules/etf/etfQuoteStore').catch(() => null)
    if (etfQuoteStoreModule?.useEtfQuoteStore) {
      useEtfQuoteStoreResult.value = etfQuoteStoreModule.useEtfQuoteStore()
    }
  }
})

// 根据模式选择不同的数据源（使用计算属性，避免未初始化时出错）
const marketStore = computed(() => {
  return props.isEtfMode ? useEtfQuoteStoreResult.value : useQuoteStoreResult.value
})
const cbQuote = ref<any>(null)

// 初始化 cbQuote（通过动态导入，避免直接依赖）
onMounted(async () => {
  if (props.isCbMode && useCbQuote) {
    cbQuote.value = useCbQuote(props.symbol, props.market, {
      autoRefreshInterval: props.autoRefreshInterval,
      maxRetries: 2
    })
  }
})

// 响应式状态
const loading = computed(() => {
  if (props.isCbMode && cbQuote.value) {
    return cbQuote.value.loading.value
  }
  // 股票模式下检查marketStore中的加载状态
  const store = marketStore.value
  if (!store) return false
  const key = `${props.symbol}:${props.market}`;
  return store.loading?.[key] || false
})

const error = computed(() => {
  if (props.isCbMode && cbQuote.value) {
    return cbQuote.value.error.value
  }
  // 股票模式下检查marketStore中的错误状态
  const store = marketStore.value
  if (!store) return null
  const key = `${props.symbol}:${props.market}`;
  return store.errors?.[key] || null
})

// 修改quoteData的计算逻辑，使其在可转债模式下也能正确获取WebSocket数据
const quoteData = computed(() => {
  if (props.isCbMode) {
    // 可转债模式优先使用useCbQuote获取的数据
    if (cbQuote.value && cbQuote.value.quote.value) {
      return cbQuote.value.quote.value
    }
    // 如果useCbQuote没有数据，尝试从marketStore获取（WebSocket数据）
    const store = marketStore.value
    if (!store) return null
    const key = `${props.symbol}:${props.market}`;
    return store.quotes?.[key] || null;
  } else {
    // 股票或ETF模式使用marketStore数据
    const store = marketStore.value
    if (!store) return null
    const key = `${props.symbol}:${props.market}`;
    return store.quotes?.[key] || null;
  }
})

// 格式化价格
const formatPrice = computed(() => {
  if (!quoteData.value) return '--'

  if (props.isCbMode && 'lastPrice' in quoteData.value) {
    // 可转债数据 - 保留三位小数
    const cbQuote = quoteData.value as unknown as ConvertibleBondQuote
    const lastPrice = cbQuote.lastPrice
    if (typeof lastPrice === 'number' && !isNaN(lastPrice)) {
      return lastPrice.toFixed(3)
    }
    return '--'
  } else if (props.isEtfMode && 'last' in quoteData.value) {
    // ETF数据 - 保留三位小数
    const etfQuote = quoteData.value as Quote
    const last = etfQuote.last
    // 处理字符串格式的数值
    const lastNum = typeof last === 'string' ? parseFloat(last) : last
    if (typeof lastNum === 'number' && !isNaN(lastNum)) {
      return lastNum.toFixed(3)
    }
    return '--'
  } else if (!props.isCbMode && !props.isEtfMode && 'last' in quoteData.value) {
    // 股票数据 - 保留两位小数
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
    const cbQuote = quoteData.value as unknown as ConvertibleBondQuote
    const changePercentValue = cbQuote.changePercent
    if (typeof changePercentValue === 'number' && !isNaN(changePercentValue)) {
      changePercent = changePercentValue
    }
  } else if ((props.isEtfMode || (!props.isCbMode && !props.isEtfMode)) && 'last' in quoteData.value && ('pre_close' in quoteData.value || 'prevClose' in quoteData.value)) {
    // ETF或股票数据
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
    // 可转债数据 - 保留三位小数
    const cbQuote = quoteData.value as unknown as ConvertibleBondQuote
    const changeValue = cbQuote.change
    if (typeof changeValue === 'number' && !isNaN(changeValue)) {
      change = changeValue
    }
  } else if ((props.isEtfMode || (!props.isCbMode && !props.isEtfMode)) && 'last' in quoteData.value && ('pre_close' in quoteData.value || 'prevClose' in quoteData.value)) {
    // ETF或股票数据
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
  // 可转债保留三位小数，ETF和股票保留两位小数
  const decimals = props.isCbMode ? 3 : 2
  return `${sign}${change.toFixed(decimals)}`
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

// 格式化成交额
const formatAmount = computed(() => {
  if (!quoteData.value) return '--'

  let amount = 0
  if ('amount' in quoteData.value) {
    const amountValue = quoteData.value.amount
    if (typeof amountValue === 'number' && !isNaN(amountValue)) {
      amount = amountValue
    } else if (typeof amountValue === 'string') {
      amount = parseFloat(amountValue) || 0
    }
  }

  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(3)}亿`
  } else if (amount >= 10000) {
    return `${(amount / 10000).toFixed(3)}万`
  }
  return amount.toFixed(3)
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
      }).replace(/\//g, '/').replace(',', '') // 保持斜杠分隔符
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
    const cbQuote = quoteData.value as unknown as ConvertibleBondQuote
    const change = cbQuote.change
    if (typeof change === 'number' && !isNaN(change)) {
      changeValue = change
    }
  } else if ((props.isEtfMode || (!props.isCbMode && !props.isEtfMode)) && 'last' in quoteData.value && ('pre_close' in quoteData.value || 'prevClose' in quoteData.value)) {
    // ETF或股票数据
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
  if (props.isCbMode && cbQuote.value) {
    await cbQuote.value.fetchQuote()
  } else {
    // 股票或ETF模式保持原有逻辑
    try {
      const store = marketStore.value
      if (store) {
        await store.fetchQuote(props.symbol, props.market)
      }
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
    // 股票或ETF模式下取消请求
    const store = marketStore.value
    if (store && typeof store === 'object' && 'invalidateSymbol' in store) {
      // @ts-ignore
      store.invalidateSymbol(props.symbol, props.market)
    }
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
watch(() => marketStore.value?.quotes?.[`${props.symbol}:${props.market}`], () => {
}, { immediate: true })
</script>

<template>
  <el-card class="monitor-item-card" shadow="hover">
    <div class="card-content">
      <!-- 第一行：代码、名称、市场、删除按钮 -->
      <div class="row first-row">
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

      <!-- 第二行：价格、涨跌额、涨跌幅 -->
      <div v-if="quoteData" class="row second-row">
        <span class="price" :class="priceChangeClass">{{ formatPrice }}</span>
        <span class="change-amount" :class="priceChangeClass">{{ formatChangeAmount }}</span>
        <span class="change-percent" :class="priceChangeClass">{{ formatChange }}</span>
      </div>

      <!-- 第三行：成交量和成交额 -->
      <div v-if="quoteData" class="row third-row">
        <span class="volume-info">
          <span class="volume-label">成交量:</span>
          <span class="volume-value">{{ formatVolume }}</span>
        </span>
        <span class="amount-info">
          <span class="amount-label">成交额:</span>
          <span class="amount-value">{{ formatAmount }}</span>
        </span>
      </div>

      <!-- 第四行：更新时间 -->
      <div v-if="quoteData" class="row fourth-row">
        <span class="update-time">{{ formatUpdateTime }}</span>
      </div>

      <!-- 加载和错误状态 -->
      <div v-else class="loading-state">
        <el-skeleton v-if="loading" :rows="4" animated />
        <div v-else-if="error" class="error-state">
          <el-icon class="error-icon"><Warning /></el-icon>
          <span class="error-text">{{ error }}</span>
          <el-button size="small" type="primary" @click="retryFetch" link>重试</el-button>
        </div>
        <div v-else class="error-state">
          <el-icon class="error-icon"><Warning /></el-icon>
          <span>数据加载失败，请点击重试按钮</span>
          <el-button size="small" type="primary" @click="retryFetch" link>重试</el-button>
        </div>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.monitor-item-card {
  margin-bottom: 16px;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.monitor-item-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
}

.row {
  display: flex;
  align-items: center;
}

/* 第一行样式 */
.first-row {
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.symbol-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.symbol {
  font-weight: bold;
  font-size: 16px;
}

.stock-name {
  font-size: 14px;
  color: #606266;
}

/* 第二行样式 */
.second-row {
  justify-content: space-between;
  align-items: baseline;
  padding: 8px 0;
}

.price {
  font-size: 24px;
  font-weight: bold;
  flex: 2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.change-amount {
  font-size: 16px;
  font-weight: bold;
  min-width: 80px;
  text-align: center;
  flex: 1;
}

.change-percent {
  font-size: 16px;
  font-weight: bold;
  min-width: 80px;
  text-align: right;
  flex: 1;
}

/* 第三行样式 */
.third-row {
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #606266;
  padding: 4px 0;
}

.volume-info,
.amount-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.volume-label,
.amount-label {
  font-weight: 500;
  color: #606266;
}

.volume-value,
.amount-value {
  font-weight: bold;
  color: #303133;
}

/* 第四行样式 */
.fourth-row {
  justify-content: center;
  padding-top: 4px;
  border-top: 1px solid #f0f0f0;
}

.update-time {
  text-align: center;
  font-size: 12px;
  color: #909399;
}

.loading-state {
  min-height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #f56c6c;
  min-height: 120px;
  justify-content: center;
  text-align: center;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .card-content {
    padding: 12px;
  }

  .symbol {
    font-size: 14px;
  }

  .price {
    font-size: 20px;
  }

  .change-amount,
  .change-percent {
    font-size: 14px;
    min-width: 70px;
  }

  .symbol-info {
    gap: 6px;
  }
}
</style>
