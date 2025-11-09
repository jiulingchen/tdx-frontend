<template>
  <div class="chart-section">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><Histogram /></el-icon>
        <div class="header-text">
          <span class="header-title">错误趋势</span>
          <span class="header-subtitle">系统错误日志趋势</span>
        </div>
      </div>
    </div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { Histogram } from '@element-plus/icons-vue'
import type { ErrorTrendItem } from '@/modules/toolbox'

const props = defineProps<{
  data: ErrorTrendItem[]
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: any = null

// 使用动态导入获取 echarts，避免直接依赖
let echarts: any = null

onMounted(async () => {
  const echartsModule = await import('@/utils/echarts').catch(() => null)
  if (echartsModule?.default) {
    echarts = echartsModule.default
    renderChart()
  }
})

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})

watch(() => props.data, () => {
  if (chartInstance && props.data && props.data.length > 0) {
    renderChart()
  }
}, { deep: true })

const renderChart = () => {
  if (!chartRef.value || !echarts || !props.data || props.data.length === 0) {
    if (chartInstance) {
      chartInstance.setOption({
        title: {
          text: '暂无数据',
          left: 'center',
          top: 'middle',
          textStyle: {
            color: '#999',
            fontSize: 14
          }
        }
      })
    }
    return
  }
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }
  
  // 按日期分组数据
  const dateMap = new Map<string, { ERROR: number; WARN: number }>()
  props.data.forEach(item => {
    if (!dateMap.has(item.date)) {
      dateMap.set(item.date, { ERROR: 0, WARN: 0 })
    }
    const counts = dateMap.get(item.date)!
    if (item.level === 'ERROR') {
      counts.ERROR += item.count
    } else if (item.level === 'WARN') {
      counts.WARN += item.count
    }
  })
  
  const timeLabels = Array.from(dateMap.keys())
  const errorData = timeLabels.map(date => dateMap.get(date)!.ERROR)
  const warnData = timeLabels.map(date => dateMap.get(date)!.WARN)

  chartInstance?.setOption({
    animation: true,
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: ['ERROR', 'WARN'],
      top: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: timeLabels,
      axisLabel: {
        rotate: 45,
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => {
          if (value >= 1000) return (value / 1000).toFixed(1) + 'K'
          return value.toString()
        }
      }
    },
    series: [
      {
        type: 'bar',
        data: errorData,
        name: 'ERROR',
        itemStyle: { color: '#ef4444' },
        label: {
          show: true,
          position: 'top'
        }
      },
      {
        type: 'bar',
        data: warnData,
        name: 'WARN',
        itemStyle: { color: '#f59e0b' },
        label: {
          show: true,
          position: 'top'
        }
      }
    ]
  })
}
</script>

