<template>
  <div class="chart-section">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><DataLine /></el-icon>
        <div class="header-text">
          <span class="header-title">系统指标</span>
          <span class="header-subtitle">系统性能监控指标</span>
        </div>
      </div>
    </div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { DataLine } from '@element-plus/icons-vue'
import type { SystemMetric } from '@/modules/toolbox'

const props = defineProps<{
  data: SystemMetric[]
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
  if (chartInstance) {
    renderChart()
  }
}, { deep: true })

const renderChart = () => {
  if (!chartRef.value || !echarts) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }
  
  if (!props.data || props.data.length === 0) {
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
  
  const metricNames = props.data.map(m => m.name)
  const metricValues = props.data.map(m => m.value)
  const metricUnits = props.data.map(m => m.unit || '')
  
  // 格式化工具提示
  const formatter = (params: any) => {
    const param = Array.isArray(params) ? params[0] : params
    const index = param.dataIndex
    const unit = metricUnits[index] || ''
    return `${param.name}<br/>${param.seriesName}: ${param.value}${unit}`
  }
  
  chartInstance?.setOption({
    animation: true,
    tooltip: {
      trigger: 'axis',
      formatter: formatter,
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: metricNames,
      axisLabel: {
        rotate: 45,
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => {
          // 根据数值大小自动格式化
          // 如果是字节数（大于等于1024）
          if (value >= 1024 * 1024 * 1024) {
            return (value / (1024 * 1024 * 1024)).toFixed(1) + 'GB'
          } else if (value >= 1024 * 1024) {
            return (value / (1024 * 1024)).toFixed(1) + 'MB'
          } else if (value >= 1024) {
            return (value / 1024).toFixed(1) + 'KB'
          } else if (value >= 1000000) {
            return (value / 1000000).toFixed(1) + 'M'
          } else if (value >= 1000) {
            return (value / 1000).toFixed(1) + 'K'
          }
          return value.toString()
        }
      }
    },
    series: [
      {
        name: '系统指标',
        type: 'bar',
        data: metricValues,
        itemStyle: {
          color: (params: any) => {
            // 根据数值大小设置不同颜色
            const value = params.value
            if (value > 80) return '#f56565' // 红色 - 高值
            if (value > 50) return '#ed8936' // 橙色 - 中高值
            if (value > 20) return '#ecc94b' // 黄色 - 中值
            return '#48bb78' // 绿色 - 低值
          }
        },
        label: {
          show: true,
          position: 'top',
          formatter: (params: any) => {
            const index = params.dataIndex
            const unit = metricUnits[index] || ''
            return `${params.value}${unit}`
          }
        }
      }
    ]
  })
}
</script>

