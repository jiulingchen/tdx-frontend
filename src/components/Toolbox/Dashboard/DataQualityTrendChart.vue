<template>
  <div class="chart-section">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-text">
          <span class="header-title">数据质量趋势</span>
          <span class="header-subtitle">数据完整性变化趋势</span>
        </div>
      </div>
    </div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { TrendCharts } from '@element-plus/icons-vue'
import type { DataQuality } from '@/modules/toolbox'

const props = defineProps<{
  data: DataQuality[]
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
  if (!chartRef.value || !echarts || !props.data || props.data.length === 0) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }
  
  const dates = props.data.map(d => d.date)
  const missingData = props.data.map(d => {
    const rate = d.total > 0 ? (d.missing / d.total * 100) : 0
    return parseFloat(rate.toFixed(2))
  })
  const duplicateData = props.data.map(d => {
    const rate = d.total > 0 ? (d.duplicate / d.total * 100) : 0
    return parseFloat(rate.toFixed(2))
  })
  const invalidData = props.data.map(d => {
    const rate = d.total > 0 ? (d.invalid / d.total * 100) : 0
    return parseFloat(rate.toFixed(2))
  })

  chartInstance?.setOption({
    animation: true,
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const param = Array.isArray(params) ? params[0] : params
        const index = param.dataIndex
        const item = props.data[index]
        return `${param.name}<br/>
          ${param.seriesName}: ${param.value}%<br/>
          缺失: ${item.missing} / 重复: ${item.duplicate} / 异常: ${item.invalid} / 总计: ${item.total}`
      }
    },
    legend: { 
      data: ['缺失率', '重复率', '异常率'],
      top: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        rotate: 45,
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: '{value}%' },
      min: 0,
      max: 100
    },
    dataZoom: [
      { type: 'inside', start: 0, end: 100 },
      { type: 'slider', start: 0, end: 100, bottom: 10 }
    ],
    series: [
      {
        type: 'line',
        data: missingData,
        name: '缺失率',
        smooth: true,
        lineStyle: { color: '#06b6d4', width: 2 },
        itemStyle: { color: '#06b6d4' },
        areaStyle: { opacity: 0.3 }
      },
      {
        type: 'line',
        data: duplicateData,
        name: '重复率',
        smooth: true,
        lineStyle: { color: '#a78bfa', width: 2 },
        itemStyle: { color: '#a78bfa' },
        areaStyle: { opacity: 0.3 }
      },
      {
        type: 'line',
        data: invalidData,
        name: '异常率',
        smooth: true,
        lineStyle: { color: '#f59e0b', width: 2 },
        itemStyle: { color: '#f59e0b' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  })
}
</script>

