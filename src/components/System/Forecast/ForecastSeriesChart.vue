<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import echarts from '@/utils/echarts'
import type { ForecastPoint } from '@/modules/system/composables/useFactorForecast'

interface Props {
  series: ForecastPoint[]
  loading: boolean
}

const props = defineProps<Props>()

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.EChartsType | null = null

function renderChart() {
  if (!chartRef.value) return
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }

  const labels = props.series.map(point => new Date(point.timestamp).toLocaleString('zh-CN', { hour12: false }))
  const actual = props.series.map(point => point.actual ?? null)
  const predicted = props.series.map(point => point.predicted)
  const lower = props.series.map(point => point.lower)
  const upper = props.series.map(point => point.upper)

  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['真实', '预测', '置信区间'] },
    grid: { left: 50, right: 20, top: 36, bottom: 30 },
    xAxis: {
      type: 'category',
      data: labels,
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (val: number) => (val * 100).toFixed(1) + '%' },
    },
    series: [
      {
        name: '置信区间',
        type: 'line',
        data: upper,
        lineStyle: { opacity: 0 },
        stack: 'confidence-band',
        areaStyle: { color: 'rgba(33, 150, 243, 0.12)' },
      },
      {
        name: '置信区间',
        type: 'line',
        data: lower,
        lineStyle: { opacity: 0 },
        stack: 'confidence-band',
        areaStyle: { color: '#fff' },
      },
      {
        name: '真实',
        type: 'line',
        data: actual,
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 2, color: '#43a047' },
      },
      {
        name: '预测',
        type: 'line',
        data: predicted,
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 2, color: '#1e88e5' },
      },
    ],
  })
}

function handleResize() {
  chart?.resize()
}

onMounted(() => {
  renderChart()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (chart) {
    chart.dispose()
    chart = null
  }
})

watch(() => props.series, () => {
  if (!props.series || props.series.length === 0) return
  renderChart()
}, { deep: true })
</script>

<template>
  <el-card shadow="never" class="forecast-chart" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">时序预测</span>
      </div>
    </template>
    <div ref="chartRef" class="chart"></div>
  </el-card>
</template>

<style scoped>
.forecast-chart {
  border-radius: 12px;
  height: 100%;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.chart {
  width: 100%;
  height: 360px;
}
</style>
