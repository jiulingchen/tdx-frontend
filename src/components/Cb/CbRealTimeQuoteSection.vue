<template>
  <transition name="slide-fade">
    <div v-if="quoteData" class="cb-real-time-quote-wrapper">
      <div class="cb-real-time-quote-header">
        <div class="header-left">
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          <div class="header-text">
            <span class="header-title">实时报价</span>
            <span class="header-subtitle">{{ quoteData.name }} ({{ quoteData.symbol }})</span>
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
      
      <CbRealTimeQuoteCard 
        :symbol="quoteData?.symbol" 
        :market="quoteData?.market" 
        :quote="quoteData"
        :auto-refresh-interval="5000" 
      />
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { TrendCharts, Close } from '@element-plus/icons-vue'
import CbRealTimeQuoteCard from './CbRealTimeQuoteCard.vue'
import { CbApiService } from '@/modules/cb/cbApiService'
import type { ConvertibleBondQuote, CbQuoteApiResponse } from '@/modules/cb/types/cbTypes'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  quote?: ConvertibleBondQuote
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const quoteData = ref<ConvertibleBondQuote | null>(null)

// 如果传入了报价数据，直接使用
if (props.quote) {
  quoteData.value = props.quote
}

const loading = ref(false)
let refreshTimer: number | null = null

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
            
            quoteData.value = convertedData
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
          
          quoteData.value = convertedData
          return // 成功获取数据，退出重试循环
        }
      }
    } catch (error: any) {
      // 忽略请求取消错误，这是正常现象
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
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
  
  // 所有重试都失败了，输出错误信息
  console.error('❌ [CbRealTimeQuoteSection] 获取报价失败:', lastError)
}

const fetchQuote = fetchQuoteWithRetry; // 使用带重试机制的函数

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
    quoteData.value = newQuote
  }
}, { immediate: true })

// 组件挂载时启动自动刷新
onMounted(() => {
  // 每5秒自动刷新一次
  refreshTimer = window.setInterval(() => {
    fetchQuote()
  }, 5000)
})

// 组件卸载时停止自动刷新
onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
})
</script>

<style scoped>
@import '@/assets/styles/components/CbComponents.css';
</style>