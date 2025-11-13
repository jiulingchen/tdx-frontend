<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import echarts from '@/utils/echarts'
import type { ErrorCategoryItem } from '@/modules/system/composables/useErrorMonitoring'

interface Props {
  categories: ErrorCategoryItem[]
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

  const data = props.categories.map(item => ({
    name: item.category,
    value: item.count,
  }))

  chart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: {
      orient: 'vertical',
      right: 0,
      top: 'center',
    },
    series: [
      {
        name: '错误分类',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['45%', '50%'],
        avoidLabelOverlap: true,
        data,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          formatter: '{b}: {d}%'
        },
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

watch(() => props.categories, () => {
  if (!props.categories || props.categories.length === 0) return
  renderChart()
}, { deep: true })
</script>

<template>
  <el-card shadow="never" class="category-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">分类占比</span>
      </div>
    </template>
    <div ref="chartRef" class="chart"></div>
  </el-card>
</template>

<style scoped>
.category-card {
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
