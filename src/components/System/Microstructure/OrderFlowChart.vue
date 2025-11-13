<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import echarts from '@/utils/echarts'
import type { OrderFlowPoint } from '@/modules/system/composables/useMicrostructureAnalysis'

interface Props {
  flow: OrderFlowPoint[]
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

  const labels = props.flow.map(point => new Date(point.timestamp).toLocaleTimeString('zh-CN', { hour12: false }))
  const buy = props.flow.map(point => point.aggressiveBuy)
  const sell = props.flow.map(point => point.aggressiveSell)
  const passive = props.flow.map(point => point.passiveFill)

  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['主动买入', '主动卖出', '被动成交'] },
    grid: { left: 40, right: 20, top: 36, bottom: 30 },
    xAxis: {
      type: 'category',
      data: labels,
      boundaryGap: true,
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: '{value}' },
    },
    series: [
      {
        name: '主动买入',
        type: 'bar',
        data: buy,
        itemStyle: { color: '#26a69a' },
        stack: 'flow',
      },
      {
        name: '主动卖出',
        type: 'bar',
        data: sell,
        itemStyle: { color: '#ef5350' },
        stack: 'flow',
      },
      {
        name: '被动成交',
        type: 'line',
        data: passive,
        smooth: true,
        yAxisIndex: 0,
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

watch(() => props.flow, () => {
  if (!props.flow || props.flow.length === 0) return
  renderChart()
}, { deep: true })
</script>

<template>
  <el-card shadow="never" class="order-flow-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">订单流动态</span>
      </div>
    </template>
    <div ref="chartRef" class="chart"></div>
  </el-card>
</template>

<style scoped>
.order-flow-card {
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
