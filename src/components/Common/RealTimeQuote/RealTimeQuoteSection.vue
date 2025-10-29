<template>
  <transition name="slide-fade">
    <div v-if="quoteData" class="real-time-quote-wrapper">
      <div class="real-time-quote-header">
        <div class="header-left">
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          <div class="header-text">
            <span class="header-title">实时报价</span>
            <span class="header-subtitle">{{ quoteData.name ? `${quoteData.symbol}(${quoteData.name})` : quoteData.symbol }}</span>
          </div>
          <el-tag :type="quoteData.market === 'SH' ? 'success' : 'warning'" class="market-tag">
            {{ quoteData.market === 'SH' ? '沪市' : '深市' }}
          </el-tag>
        </div>
        <div class="header-right">
          <el-button size="small" type="danger" plain @click="onClose">
            <el-icon><Close /></el-icon>
            关闭
          </el-button>
        </div>
      </div>
      
      <RealTimeQuoteCard 
        :symbol="quoteData?.symbol" 
        :market="quoteData?.market" 
        :quote="quoteData"
        :auto-refresh-interval="autoRefreshInterval"
        :price-decimals="props.priceDecimals || 2"
        :fetch-data="fetchData"
        @update:quote="onQuoteUpdate"
      />
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { TrendCharts, Close } from '@element-plus/icons-vue'
import RealTimeQuoteCard from './RealTimeQuoteCard.vue'
import type { RealTimeQuoteData } from './types'

const props = defineProps<{
  symbol?: string
  market?: string
  quote?: RealTimeQuoteData
  autoRefreshInterval?: number
  priceDecimals?: number
  fetchData?: (symbol: string, market: string) => Promise<RealTimeQuoteData>
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'update:quote', quote: RealTimeQuoteData): void
}>()

const quoteData = ref<RealTimeQuoteData | null>(null)

// 如果传入了报价数据，直接使用
if (props.quote) {
  quoteData.value = props.quote
}

const loading = ref(false)
let refreshTimer: ReturnType<typeof setInterval> | null = null
let isComponentUnmounted = false

const fetchQuote = async () => {
  if (!props.symbol || !props.market || !props.fetchData) {
    return
  }
  
  try {
    loading.value = true
    const data = await props.fetchData(props.symbol, props.market)
    // 只有在组件未卸载时才更新数据
    if (!isComponentUnmounted) {
      // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
      if (quoteData.value) {
        Object.assign(quoteData.value, data)
      } else {
        quoteData.value = data
      }
      emit('update:quote', quoteData.value)
    }
  } catch (error: any) {
    // 忽略取消请求的错误
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      // 请求被取消是正常现象，不需要报错
      return
    }
    // 获取报价失败
  } finally {
    if (!isComponentUnmounted) {
      loading.value = false
    }
  }
}

const onQuoteUpdate = (quote: RealTimeQuoteData) => {
  // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
  if (quoteData.value) {
    Object.assign(quoteData.value, quote)
  } else {
    quoteData.value = quote
  }
  emit('update:quote', quoteData.value)
}

const onClose = () => {
  emit('close')
}

// 监听参数变化，重新获取数据
watch(() => [props.symbol, props.market], () => {
  fetchQuote()
}, { immediate: true })

// 监听报价数据变化
watch(() => props.quote, (newQuote) => {
  if (newQuote) {
    // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
    if (quoteData.value) {
      Object.assign(quoteData.value, newQuote)
    } else {
      quoteData.value = newQuote
    }
  }
}, { immediate: true })

// 组件挂载时启动自动刷新
onMounted(() => {
  // 每5秒自动刷新一次
  refreshTimer = setInterval(() => {
    fetchQuote()
  }, props.autoRefreshInterval || 5000)
})

// 组件卸载时停止自动刷新
onUnmounted(() => {
  isComponentUnmounted = true
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
})
</script>

<style scoped>
@import '@/assets/styles/components/CbComponents.css';
</style>