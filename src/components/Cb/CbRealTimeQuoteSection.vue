<template>
  <transition name="slide-fade">
    <el-card v-if="quoteData" class="cb-real-time-quote-section" shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon"><TrendCharts /></el-icon>
            <div class="header-text">
              <span class="header-title">实时报价</span>
              <span class="header-subtitle">{{ quoteData.name }} ({{ quoteData.symbol }})</span>
            </div>
            <el-tag :type="market === 'SH' ? 'success' : 'warning'" class="market-tag">
              {{ market === 'SH' ? '沪市' : '深市' }}
            </el-tag>
          </div>
          <div class="header-right">
            <el-button size="small" type="primary" plain @click="refreshQuote">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
            <el-button size="small" type="danger" plain @click="onClose">
              <el-icon><Close /></el-icon>
              关闭
            </el-button>
          </div>
        </div>
      </template>
      
      <CbRealTimeQuoteCard 
        :symbol="symbol" 
        :market="market" 
        :auto-refresh-interval="5000" 
      />
    </el-card>
  </transition>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { TrendCharts, Refresh, Close } from '@element-plus/icons-vue'
import CbRealTimeQuoteCard from './CbRealTimeQuoteCard.vue'
import { CbApiService } from '@/modules/cb/cbApiService'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const quoteData = ref<ConvertibleBondQuote | null>(null)
const loading = ref(false)
let refreshTimer: number | null = null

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

const refreshQuote = () => {
  fetchQuote()
}

const onClose = () => {
  emit('close')
}

// 监听参数变化，重新获取数据
watch(() => [props.symbol, props.market], () => {
  fetchQuote()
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
.cb-real-time-quote-section {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
}

.header-text {
  display: flex;
  flex-direction: column;
}

.header-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
}

.market-tag {
  margin-left: 8px;
}

.header-right {
  display: flex;
  gap: 8px;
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
</style>