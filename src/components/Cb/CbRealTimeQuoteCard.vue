<template>
  <div class="cb-real-time-quote-card" :class="{ 'loading': loading, 'error': error }">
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
          <span class="price" :class="[quoteData.change > 0 ? 'positive' : quoteData.change < 0 ? 'negative' : 'neutral', priceAnimationClass]">
            {{ formatNumber(quoteData.lastPrice, 3) }}
          </span>
          <span class="change" :class="quoteData.change > 0 ? 'positive' : quoteData.change < 0 ? 'negative' : 'neutral'">
            {{ quoteData.change > 0 ? '+' : '' }}{{ formatNumber(quoteData.change, 3) }}
            ({{ quoteData.changePercent > 0 ? '+' : '' }}{{ formatNumber(quoteData.changePercent, 2) }}%)
          </span>
        </div>
        <div class="price-details">
          <div class="detail-row">
            <span class="label">今开:</span>
            <span class="value">{{ formatNumber(quoteData.open, 3) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">最高:</span>
            <span class="value">{{ formatNumber(quoteData.high, 3) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">最低:</span>
            <span class="value">{{ formatNumber(quoteData.low, 3) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">昨收:</span>
            <span class="value">{{ formatNumber(quoteData.prevClose, 3) }}</span>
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
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { CbApiService } from '@/modules/cb/cbApiService'
import type { ConvertibleBondQuote, CbQuoteApiResponse } from '@/modules/cb/types/cbTypes'
import axios from 'axios'

const props = withDefaults(defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  quote?: ConvertibleBondQuote
  autoRefreshInterval?: number
  showRefreshControls?: boolean
}>(), {
  autoRefreshInterval: 5000,
  showRefreshControls: true
})


const quoteData = ref<ConvertibleBondQuote | null>(null)
const loading = ref(false)
const priceAnimationClass = ref('')
let refreshTimer: number | null = null
const error = ref<string | null>(null)
const autoRefresh = ref(true)
const showRefreshControls = props.showRefreshControls !== false

// 如果传入了报价数据，直接使用
if (props.quote) {
  quoteData.value = props.quote
}

// 格式化数字
const formatNumber = (value: number | undefined, decimals: number, defaultValue: string = '0'): string => {
  if (value === undefined || isNaN(value)) return defaultValue
  return value.toFixed(decimals)
}

// 格式化成交量
const formatVolume = (volume: number | undefined): string => {
  if (volume === undefined || isNaN(volume)) return '--'
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
}

// 格式化成交额
const formatTurnover = (turnover: number | undefined): string => {
  if (turnover === undefined || isNaN(turnover)) return '--'
  if (turnover >= 100000000) {
    return `${(turnover / 100000000).toFixed(2)}亿`
  } else if (turnover >= 10000) {
    return `${(turnover / 10000).toFixed(2)}万`
  }
  return turnover.toString()
}

// 格式化更新时间
const formatUpdateTime = (timeString: string | undefined): string => {
  if (!timeString) return '--'
  
  try {
    // 创建日期对象
    const date = new Date(timeString)
    
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      // 如果是无效日期，尝试直接解析字符串
      const match = timeString.match(/^\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}/)
      if (match) {
        const parts = match[0].split(/[-T:\s]/)
        if (parts.length >= 6) {
          return `${parts[0]}/${parts[1]}/${parts[2]} ${parts[3]}:${parts[4]}:${parts[5]}`
        }
      }
      return timeString
    }
    
    // 格式化为 YYYY/MM/DD hh:mm:ss
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')
    
    return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`
  } catch (error) {
    // 出现错误时返回原始字符串
    return timeString
  }
}

// 添加带重试机制的获取报价函数
const fetchQuoteWithRetry = async (maxRetries = 3) => {
  
  if (!props.symbol || !props.market) {
    return
  }
  
  let lastError: any = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      loading.value = true
      
      const response = await CbApiService.quote.getQuote({
        symbol: props.symbol,
        market: props.market
      })
      
      // 更详细的判断逻辑
      if (response && typeof response === 'object') {
        // 情况1: 标准的CbApiResponse格式 (有success和data属性)
        if ('success' in response) {
          if (response.success && response.data) {
            // 将API返回的数据转换为前端需要的格式
            const apiData = response.data as unknown as CbQuoteApiResponse
            const convertedData = {
              symbol: apiData.symbol,
              name: apiData.name,
              market: apiData.market,
              lastPrice: parseFloat(apiData.last || '0'),
              change: parseFloat(apiData.last || '0') - parseFloat(apiData.pre_close || '0'),
              changePercent: parseFloat(apiData.last || '0') && parseFloat(apiData.pre_close || '0') 
                ? ((parseFloat(apiData.last || '0') - parseFloat(apiData.pre_close || '0')) / parseFloat(apiData.pre_close || '1')) * 100
                : 0,
              volume: parseInt(apiData.volume || '0'),
              turnover: parseFloat(apiData.amount || '0'),
              open: parseFloat(apiData.open || '0'),
              high: parseFloat(apiData.high || '0'),
              low: parseFloat(apiData.low || '0'),
              prevClose: parseFloat(apiData.pre_close || '0'),
              conversionPremium: 0, // API未提供，设置默认值
              bondYield: 0, // API未提供，设置默认值
              impliedVolatility: 0, // API未提供，设置默认值
              underlyingPrice: 0, // API未提供，设置默认值
              underlyingChange: 0, // API未提供，设置默认值
              underlyingChangePercent: 0, // API未提供，设置默认值
              updateTime: apiData.timestamp || new Date().toISOString()
            }
            
            // 添加价格动画效果
            if (quoteData.value) {
              if (convertedData.lastPrice > quoteData.value.lastPrice) {
                priceAnimationClass.value = 'price-up'
              } else if (convertedData.lastPrice < quoteData.value.lastPrice) {
                priceAnimationClass.value = 'price-down'
              }
              
              // 清除动画类名
              setTimeout(() => {
                priceAnimationClass.value = ''
              }, 500)
            }
            
            quoteData.value = convertedData
            error.value = null // 清除错误信息
            return // 成功获取数据，退出重试循环
          }
        } 
        // 情况2: 直接返回数据对象格式 (没有success属性，但有symbol等数据属性)
        else if ('symbol' in response && 'name' in response && 'last' in response) {
          // 直接返回了数据对象，而不是包装在data属性中
          const apiData = response as unknown as CbQuoteApiResponse
          const convertedData = {
            symbol: apiData.symbol,
            name: apiData.name,
            market: apiData.market,
            lastPrice: parseFloat(apiData.last || '0'),
            change: parseFloat(apiData.last || '0') - parseFloat(apiData.pre_close || '0'),
            changePercent: parseFloat(apiData.last || '0') && parseFloat(apiData.pre_close || '0') 
              ? ((parseFloat(apiData.last || '0') - parseFloat(apiData.pre_close || '0')) / parseFloat(apiData.pre_close || '1')) * 100
              : 0,
            volume: parseInt(apiData.volume || '0'),
            turnover: parseFloat(apiData.amount || '0'),
            open: parseFloat(apiData.open || '0'),
            high: parseFloat(apiData.high || '0'),
            low: parseFloat(apiData.low || '0'),
            prevClose: parseFloat(apiData.pre_close || '0'),
            conversionPremium: 0, // API未提供，设置默认值
            bondYield: 0, // API未提供，设置默认值
            impliedVolatility: 0, // API未提供，设置默认值
            underlyingPrice: 0, // API未提供，设置默认值
            underlyingChange: 0, // API未提供，设置默认值
            underlyingChangePercent: 0, // API未提供，设置默认值
            updateTime: apiData.timestamp || new Date().toISOString()
          }
          
          // 添加价格动画效果
          if (quoteData.value) {
            if (convertedData.lastPrice > quoteData.value.lastPrice) {
              priceAnimationClass.value = 'price-up'
            } else if (convertedData.lastPrice < quoteData.value.lastPrice) {
              priceAnimationClass.value = 'price-down'
            }
            
            // 清除动画类名
            setTimeout(() => {
              priceAnimationClass.value = ''
            }, 500)
          }
          
          quoteData.value = convertedData
          error.value = null // 清除错误信息
          return // 成功获取数据，退出重试循环
        }
      }
    } catch (error: any) {
      // 忽略请求取消错误，这是正常现象
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED' || axios.isCancel(error)) {
        return;
      }
      lastError = error;
      
      // 如果不是最后一次尝试，等待一段时间再重试
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    } finally {
      loading.value = false
    }
  }
  
  // 所有重试都失败了，设置错误信息
  console.error('❌ [CbRealTimeQuoteCard] 获取报价失败:', lastError)
  error.value = lastError?.message || '获取报价失败'
}

const fetchQuote = fetchQuoteWithRetry; // 使用带重试机制的函数

const refreshQuote = () => {
  fetchQuote()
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

const toggleAutoRefresh = (enabled: boolean) => {
  if (enabled) {
    startAutoRefresh()
  } else {
    stopAutoRefresh()
  }
}

// 监听参数变化，重新获取数据
watch(() => [props.symbol, props.market], () => {
  stopAutoRefresh()
  fetchQuote()
  if (autoRefresh.value) {
    startAutoRefresh()
  }
}, { immediate: true })

// 监听报价数据变化
watch(() => props.quote, (newQuote) => {
  if (newQuote) {
    quoteData.value = newQuote
  }
}, { immediate: true })

// 组件挂载时启动自动刷新
onMounted(() => {
  if (autoRefresh.value) {
    startAutoRefresh()
  }
})

// 组件卸载时停止自动刷新
onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
@import '@/assets/styles/components/TrulyUnifiedRealTimeQuoteCard.css';
</style>