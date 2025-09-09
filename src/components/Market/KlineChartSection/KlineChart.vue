<template>
  <div 
    ref="klineRef" 
    class="kline-chart"
  />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useKlineChartSection } from '@/modules/market/KlineChartSection'
import type { IndicatorConfig } from '../../../types/indicator'

const props = defineProps<{
  symbol?: string
  name?: string
  kCategory?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'
  kAdjust?: 'none' | 'qfq' | 'hfq'
  ind?: IndicatorConfig
  bars?: any[]
  isDark?: boolean
  showMainMA?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:kCategory', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void
  (e: 'update:ind', value: IndicatorConfig): void
  (e: 'fetch-kline', symbol: string, market: string, category: string, adjust: string): void
  (e: 'update:showMainMA', value: boolean): void
}>()

// 使用模板引用
const klineRef = ref<HTMLDivElement | null>(null)

// 使用组合式函数
const {
  localKCategory,
  localInd,
  localShowMainMA,
  onCategoryChange,
  onMainMAChange,
  onIndChange,
  renderKline
} = useKlineChartSection(props, emit)

// 监听数据变化并重新渲染
watch(() => [props.bars, props.isDark, props.showMainMA], () => {
  nextTick(() => {
    renderKline()
  })
}, { deep: true })

// 监听指标变化
watch(() => props.ind, () => {
  nextTick(() => {
    renderKline()
  })
}, { deep: true })

onMounted(() => {
  // 确保DOM已渲染后再初始化图表
  nextTick(() => {
    renderKline()
  })
})

onUnmounted(() => {
  // 清理资源的操作在useKlineChartSection中已经处理
})
</script>

<style scoped>
.kline-chart {
  width: 100%;
  height: 720px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(228, 231, 237, 0.6);
  background: #ffffff;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.kline-chart::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #409eff, #6495ed, #87ceeb);
  opacity: 0.8;
  z-index: 1;
}

.kline-chart:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
  border-color: rgba(64, 158, 255, 0.4);
}

.kline-chart:hover::before {
  opacity: 1;
}

/* 响应式高度 */
@media (max-width: 1200px) {
  .kline-chart { 
    height: 560px; 
  }
}

@media (max-width: 992px) {
  .kline-chart { 
    height: 480px; 
  }
}

@media (max-width: 768px) {
  .kline-chart { 
    height: 420px; 
  }
}

@media (max-width: 576px) {
  .kline-chart { 
    height: 360px; 
  }
}
</style>