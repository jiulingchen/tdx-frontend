<template>
  <transition name="slide-fade">
    <el-card class="real-time-quote-wrapper" shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon"><TrendCharts /></el-icon>
            <div class="header-text">
              <span class="header-title">实时报价</span>
              <span class="header-subtitle">{{
                (quoteData?.name && quoteData?.name !== 'null')
                  ? `${(quoteData?.symbol || props.symbol) ?? ''}(${quoteData?.name})`
                  : ((quoteData?.symbol || props.symbol) ?? '')
              }}</span>
            </div>
            <el-tag :type="(quoteData?.market || props.market) === 'SH' ? 'success' : 'warning'" class="market-tag">
              {{ (quoteData?.market || props.market) === 'SH' ? '沪市' : '深市' }}
            </el-tag>
          </div>
          <el-button size="small" type="danger" plain @click="onClose">
            <el-icon><Close /></el-icon>
            关闭
          </el-button>
        </div>
      </template>
      <RealTimeQuoteCard
        :symbol="((props.isEtfMode || props.isCbMode) ? props.symbol : (quoteData?.symbol || props.symbol)) || ''"
        :market="((props.isEtfMode || props.isCbMode) ? (props.market as any) : (quoteData?.market || (props.market as any))) || ''"
        :quote="(props.isEtfMode || props.isCbMode) ? undefined : (quoteData || undefined)"
        :auto-refresh-interval="autoRefreshInterval"
        :price-decimals="props.priceDecimals"
        :fetch-data="(props.isEtfMode || props.isCbMode) ? undefined : fetchData"
        :is-etf-mode="props.isEtfMode"
        :is-cb-mode="props.isCbMode"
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
  priceDecimals?: number
  fetchData?: (symbol: string, market: string) => Promise<RealTimeQuoteData>
  isEtfMode?: boolean
  isCbMode?: boolean
}>(), {
  autoRefreshInterval: 5000,
  priceDecimals: 2,
  isEtfMode: false,
  isCbMode: false
})

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'update:quote', quote: RealTimeQuoteData): void
}>()

const quoteData = ref<RealTimeQuoteData | null>(null)

// 如果是ETF或可转债模式，不使用初始化quote，避免覆盖SSE数据
if (!props.isEtfMode && !props.isCbMode && props.quote) {
  quoteData.value = props.quote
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

// 监听报价数据变化
watch(() => props.quote, (newQuote) => {
  if (newQuote && !props.isEtfMode && !props.isCbMode) {
    // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
    if (quoteData.value) {
      Object.assign(quoteData.value, newQuote)
    } else {
      quoteData.value = newQuote
    }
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