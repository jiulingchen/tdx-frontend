<template>
  <div class="kline-chart-container">
    <div ref="chartContainerRef" class="kline-chart-wrapper">
      <div v-if="!isChartReady" class="kline-chart-placeholder">
        <el-skeleton animated>
          <template #template>
            <el-skeleton-item variant="rect" class="kline-chart" />
          </template>
        </el-skeleton>
      </div>
      <div v-show="isChartReady" ref="chartRef" class="kline-chart"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useKlineChart } from '@/modules/market/KlineChartSection/klineChart'
import '@/assets/styles/components/Market/KlineChartSection/KlineChart.css'

const props = defineProps<{
  symbol?: string
  name?: string
  kCategory?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'
  kAdjust?: 'none' | 'qfq' | 'hfq'
  bars?: any[]
  isDark?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:kCategory', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void
  (e: 'fetch-kline', symbol: string, market: string, category: string, adjust: string): void
}>()

// 使用模板引用
const chartContainerRef = ref<HTMLDivElement | null>(null)
const chartRef = ref<HTMLDivElement | null>(null)

// 使用组合式函数，传递所有必要的props
const {
  localKCategory,
  isChartReady,
  onCategoryChange,
  renderKline
} = useKlineChart(props, emit)

// 监听数据变化并重新渲染
watch(() => [props.bars, props.isDark], () => {
  nextTick(() => {
    renderKline(chartRef.value)
  })
}, { deep: true })

// 监听DOM变化并重新渲染
watch(chartRef, () => {
  if (chartRef.value) {
    nextTick(() => {
      renderKline(chartRef.value)
    })
  }
})

onMounted(() => {
  // 确保DOM已渲染后再初始化图表
  nextTick(() => {
    // 延迟一段时间确保DOM完全渲染
    setTimeout(() => {
      renderKline(chartRef.value)
    }, 100)
  })
})

onUnmounted(() => {
  // 清理资源的操作在useKlineChartSection中已经处理
})
</script>