<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import echarts from '@/utils/echarts'
import type { ThroughputPoint } from '@/modules/streaming/composables/useStreamingService'

interface Props {
  metrics: ThroughputPoint[]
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

  const timestamps = props.metrics.map(item => new Date(item.timestamp).toLocaleTimeString('zh-CN', { hour12: false }))
  const ingest = props.metrics.map(item => item.ingestRate)
  const process = props.metrics.map(item => item.processRate)

  chart.setOption({
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['写入速率', '处理速率'],
    },
    grid: {
      left: 40,
      right: 20,
      top: 40,
      bottom: 30,
    },
    xAxis: {
      type: 'category',
      data: timestamps,
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => `${(value / 1000).toFixed(0)}k`,
      },
    },
    series: [
      {
        name: '写入速率',
        type: 'line',
        smooth: true,
        data: ingest,
        symbol: 'circle',
        areaStyle: {
          opacity: 0.08,
        },
        lineStyle: {
          width: 2,
        },
      },
      {
        name: '处理速率',
        type: 'line',
        smooth: true,
        data: process,
        symbol: 'circle',
        areaStyle: {
          opacity: 0.08,
        },
        lineStyle: {
          width: 2,
        },
      },
    ],
  })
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

function handleResize() {
  chart?.resize()
}

watch(() => props.metrics, () => {
  if (!props.metrics || props.metrics.length === 0) return
  renderChart()
}, { deep: true })
</script>

<template>
  <el-card shadow="never" class="throughput-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">吞吐趋势</span>
      </div>
    </template>
    <div ref="chartRef" class="chart"></div>
  </el-card>
</template>

<style scoped>
.throughput-card {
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
