<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import echarts from '@/utils/echarts'
import type { ImpactCurvePoint } from '@/modules/system/composables/useMicrostructureAnalysis'

interface Props {
  curve: ImpactCurvePoint[]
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

  const notional = props.curve.map(point => point.notional)
  const cost = props.curve.map(point => point.costBps)

  chart.setOption({
    tooltip: { trigger: 'axis', formatter: (params: any) => `${params[0].data} 百万 · ${params[1].data.toFixed(2)} bps` },
    grid: { left: 40, right: 20, top: 36, bottom: 30 },
    xAxis: {
      type: 'value',
      name: '交易规模 (百万)',
    },
    yAxis: {
      type: 'value',
      name: '冲击成本 (bps)',
    },
    series: [
      {
        type: 'scatter',
        data: props.curve.map(point => [point.notional, point.costBps]),
        symbolSize: 12,
        itemStyle: { color: '#42a5f5' },
      },
      {
        type: 'line',
        data: notional.map((x, idx) => ({ value: [x, cost[idx]] })),
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 2, color: '#1e88e5' },
        areaStyle: { opacity: 0.08 },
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

watch(() => props.curve, () => {
  if (!props.curve || props.curve.length === 0) return
  renderChart()
}, { deep: true })
</script>

<template>
  <el-card shadow="never" class="impact-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">执行冲击曲线</span>
      </div>
    </template>
    <div ref="chartRef" class="chart"></div>
  </el-card>
</template>

<style scoped>
.impact-card {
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
