<template>
  <transition name="slide-fade">
    <el-card v-if="quoteData" class="real-time-quote-wrapper" shadow="hover">
      <template #header>
        <div class="card-header">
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
          <el-button size="small" type="danger" plain @click="onClose">
            <el-icon><Close /></el-icon>
            关闭
          </el-button>
        </div>
      </template>
      <RealTimeQuoteCard
        :symbol="quoteData.symbol"
        :market="quoteData.market"
        :quote="quoteData"
        :auto-refresh-interval="autoRefreshInterval"
        :fetch-data="fetchData"
        @update:quote="onQuoteUpdate"
      />
    </el-card>
  </transition>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { TrendCharts, Close } from '@element-plus/icons-vue'
import RealTimeQuoteCard from './RealTimeQuoteCard.vue'
import type { RealTimeQuoteData } from './types'

const props = withDefaults(defineProps<{
  symbol?: string
  market?: string
  quote?: RealTimeQuoteData
  autoRefreshInterval?: number
  fetchData?: (symbol: string, market: string) => Promise<RealTimeQuoteData>
}>(), {
  autoRefreshInterval: 5000
})

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'update:quote', quote: RealTimeQuoteData): void
}>()

const quoteData = ref<RealTimeQuoteData | null>(null)

// 如果传入了报价数据，直接使用
if (props.quote) {
  quoteData.value = props.quote
}

const onQuoteUpdate = (quote: RealTimeQuoteData) => {
  quoteData.value = quote
  emit('update:quote', quote)
}

const onClose = () => {
  emit('close')
}

// 监听报价数据变化
watch(() => props.quote, (newQuote) => {
  if (newQuote) {
    quoteData.value = newQuote
  }
}, { immediate: true })
</script>

<style scoped>
@import '@/assets/styles/components/CbComponents.css';
@import '@/assets/styles/components/TrulyUnifiedRealTimeQuoteCard.css';

.real-time-quote-wrapper {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  font-weight: 600;
  color: #303133;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
}

.market-tag {
  margin-left: 8px;
}
</style>