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
import axios from 'axios'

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

const fetchQuote = async () => {
  
  if (!props.symbol || !props.market) {
    return
  }
  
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
      }
    }
  } catch (error: any) {
    // 忽略请求取消错误，这是正常现象
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED' || axios.isCancel(error)) {
      return;
    }
    console.error('❌ [CbRealTimeQuoteSection] 获取报价失败:', error)
  } finally {
    loading.value = false
  }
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
.cb-real-time-quote-wrapper {
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: rgba(255, 255, 255, 0.96);
  padding: 28px;
  border-radius: 20px;
  border: 1px solid rgba(228, 231, 237, 0.8);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(14px);
  margin: 6px;
}

.cb-real-time-quote-wrapper::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #36D9FF);
  border-radius: 16px 16px 0 0;
}

.cb-real-time-quote-wrapper:hover {
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
  border-color: rgba(64, 158, 255, 0.4);
}

.cb-real-time-quote-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8);
  margin-bottom: 6px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.header-icon {
  font-size: 22px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.header-text {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.header-subtitle {
  font-size: 16px;
  font-weight: 600;
  color: #606266;
}

.market-tag {
  margin-left: 8px;
}

.header-right {
  display: flex;
  gap: 12px;
}

.slide-fade-enter-active {
  transition: all 0.3s ease;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .cb-real-time-quote-wrapper {
    padding: 24px;
    gap: 22px;
    margin: 4px;
  }
  
  .cb-real-time-quote-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding-bottom: 20px;
    margin-bottom: 20px;
  }
  
  .header-right {
    align-self: flex-end;
  }
  
  .header-title {
    font-size: 20px;
  }
  
  .header-subtitle {
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .cb-real-time-quote-wrapper {
    padding: 20px;
    gap: 20px;
  }
  
  .header-left {
    gap: 16px;
  }
  
  .header-icon {
    font-size: 20px;
    padding: 8px;
    width: 36px;
    height: 36px;
  }
  
  .header-title {
    font-size: 18px;
  }
  
  .header-subtitle {
    font-size: 15px;
  }
  
  .header-right {
    gap: 10px;
  }
}
</style>