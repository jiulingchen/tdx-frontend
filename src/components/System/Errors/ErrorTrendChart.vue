<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import echarts from '@/utils/echarts'
import type { ErrorTrendPoint } from '@/modules/system/composables/useErrorMonitoring'

interface Props {
  trend: ErrorTrendPoint[]
  loading: boolean
}

const props = defineProps<Props>()

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.EChartsType | null = null

function formatLabel(value: string) {
  return new Date(value).toLocaleTimeString('zh-CN', { hour12: false })
}

function renderChart() {
  if (!chartRef.value) return
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }

  const labels = props.trend.map(point => formatLabel(point.timestamp))
  const errorData = props.trend.map(point => point.errorCount)
  const resolvedData = props.trend.map(point => point.resolvedCount)

  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['错误数', '已解决数'] },
    grid: { left: 40, right: 20, top: 36, bottom: 30 },
    xAxis: {
      type: 'category',
      data: labels,
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      min: 0,
      axisLabel: { formatter: '{value}' },
    },
    series: [
      {
        name: '错误数',
        type: 'line',
        data: errorData,
        smooth: true,
        symbol: 'circle',
        areaStyle: { opacity: 0.08 },
        lineStyle: { width: 2 },
      },
      {
        name: '已解决数',
        type: 'line',
        data: resolvedData,
        smooth: true,
        symbol: 'circle',
        areaStyle: { opacity: 0.05 },
        lineStyle: { width: 2 },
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

watch(() => props.trend, () => {
  if (!props.trend || props.trend.length === 0) return
  renderChart()
}, { deep: true })
</script>

<template>
  <el-card shadow="never" class="trend-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">错误趋势</span>
      </div>
    </template>
    <div ref="chartRef" class="chart"></div>
  </el-card>
</template>

<style scoped>
.trend-card {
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
  height: 320px;
}
</style>
