<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import echarts from '@/utils/echarts'
import type { FeatureImportance } from '@/modules/system/composables/useFactorForecast'

interface Props {
  features: FeatureImportance[]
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

  const labels = props.features.map(item => item.name)
  const data = props.features.map(item => (item.importance * 100).toFixed(1))

  chart.setOption({
    tooltip: { trigger: 'axis', formatter: '{b}: {c}%' },
    grid: { left: 80, right: 20, top: 20, bottom: 20 },
    xAxis: {
      type: 'value',
      axisLabel: { formatter: '{value}%' },
    },
    yAxis: {
      type: 'category',
      data: labels,
      inverse: true,
    },
    series: [
      {
        type: 'bar',
        data,
        label: { show: true, position: 'right', formatter: '{c}%' },
        itemStyle: { color: '#7e57c2', borderRadius: [0, 6, 6, 0] },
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

watch(() => props.features, () => {
  if (!props.features || props.features.length === 0) return
  renderChart()
}, { deep: true })
</script>

<template>
  <el-card shadow="never" class="importance-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">特征贡献</span>
      </div>
    </template>
    <div ref="chartRef" class="chart"></div>
  </el-card>
</template>

<style scoped>
.importance-card {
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
