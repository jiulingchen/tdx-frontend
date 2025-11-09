<template>
  <div class="chart-section">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><PieChart /></el-icon>
        <div class="header-text">
          <span class="header-title">错误来源分布</span>
          <span class="header-subtitle">错误日志来源统计</span>
        </div>
      </div>
    </div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { PieChart } from '@element-plus/icons-vue'
import type { LogItem } from '@/modules/toolbox'

const props = defineProps<{
  logs: LogItem[]
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: any = null

// 使用动态导入获取 echarts，避免直接依赖
let echarts: any = null

const sourceCount = computed(() => {
  return props.logs.reduce((acc, log) => {
    if (log.source) {
      acc[log.source] = (acc[log.source] || 0) + 1
    }
    return acc
  }, {} as Record<string, number>)
})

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

watch(() => props.logs, () => {
  if (chartInstance) {
    renderChart()
  }
}, { deep: true })

const renderChart = () => {
  if (!chartRef.value || !echarts) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }
  
  if (Object.keys(sourceCount.value).length === 0) {
    chartInstance?.setOption({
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
    return
  }
  
  const pieData = Object.entries(sourceCount.value)
    .map(([k, v]) => ({ name: k, value: v }))
    .sort((a, b) => b.value - a.value)

  chartInstance?.setOption({
    animation: true,
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle',
      data: pieData.map(item => item.name)
    },
    series: [
      {
        name: '错误来源',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
        data: pieData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: true,
          formatter: '{b}: {c} ({d}%)'
        }
      }
    ]
  })
}
</script>

