<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import echarts from '@/utils/echarts'
import type { IntegrationMetric } from '@/modules/system/composables/useMultiMarketAdapter'

interface Props {
  metrics: IntegrationMetric[]
  loading: boolean
}

const props = defineProps<Props>()

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.EChartsType | null = null

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('zh-CN', { hour12: false })
}

function renderChart() {
  if (!chartRef.value) return
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }

  const times = props.metrics.map(item => formatTime(item.timestamp))
  const successRate = props.metrics.map(item => (item.successRate * 100).toFixed(2))
  const latency = props.metrics.map(item => item.averageLatency)
  const errorRate = props.metrics.map(item => (item.errorRate * 100).toFixed(2))
  const throughput = props.metrics.map(item => Math.round(item.throughput))

  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['成功率', '平均延迟', '错误率', '吞吐'] },
    grid: { left: 40, right: 50, top: 36, bottom: 30 },
    xAxis: [{ type: 'category', data: times }],
    yAxis: [
      {
        type: 'value',
        name: '百分比',
        position: 'left',
        min: 0,
        max: 100,
        axisLabel: { formatter: '{value}%' },
      },
      {
        type: 'value',
        name: '延迟 (ms)',
        position: 'right',
        axisLabel: { formatter: '{value}' },
        splitLine: { show: false },
      },
      {
        type: 'value',
        name: '吞吐 (条/秒)',
        position: 'right',
        offset: 60,
        axisLabel: {
          formatter: (value: number) => `${Math.round(value / 1000)}k`,
        },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: '成功率',
        type: 'line',
        yAxisIndex: 0,
        smooth: true,
        data: successRate,
        areaStyle: { opacity: 0.08 },
      },
      {
        name: '错误率',
        type: 'line',
        yAxisIndex: 0,
        smooth: true,
        data: errorRate,
      },
      {
        name: '平均延迟',
        type: 'bar',
        yAxisIndex: 1,
        data: latency,
        itemStyle: { color: '#1e88e5' },
      },
      {
        name: '吞吐',
        type: 'line',
        yAxisIndex: 2,
        data: throughput,
        smooth: true,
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

watch(() => props.metrics, () => {
  if (!props.metrics || props.metrics.length === 0) return
  renderChart()
}, { deep: true })
</script>

<template>
  <el-card shadow="never" class="metric-chart" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">接入指标趋势</span>
      </div>
    </template>
    <div ref="chartRef" class="chart"></div>
  </el-card>
</template>

<style scoped>
.metric-chart {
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
