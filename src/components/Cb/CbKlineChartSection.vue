<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import type { EChartsType } from 'echarts'

const props = defineProps<{
  symbol?: string
  name?: string
  market?: 'SH' | 'SZ'
  kCategory?: string
  bars?: any[]
}>()

const emit = defineEmits<{
  (e: 'update:k-category', value: string): void
  (e: 'fetch-kline', symbol: string, market: 'SH' | 'SZ', category: string, adjust: string): void
}>()

const chartRef = ref<HTMLDivElement | null>(null)
const chart = ref<EChartsType | null>(null)
const loading = ref(false)
const localKCategory = ref(props.kCategory || 'day')

// 监听props变化
watch(() => props.kCategory, (newVal) => {
  localKCategory.value = newVal || 'day'
})

// 监听数据变化并更新图表
watch(() => props.bars, () => {
  if (chart.value && props.bars && props.bars.length > 0) {
    loading.value = false
    updateChart()
  }
}, { deep: true })

// 处理分类变化
const handleCategoryChange = (value: string) => {
  loading.value = true
  emit('update:k-category', value)
  // 确保传递所有必要的参数
  // 从props中获取market参数，如果没有则默认为'SH'
  const market = props.market || 'SH'
  emit('fetch-kline', props.symbol || '', market as 'SH' | 'SZ', value, 'none')
}

// 初始化图表
const initChart = () => {
  if (chartRef.value) {
    chart.value = echarts.init(chartRef.value)
    updateChart()
    
    // 监听窗口大小变化
    window.addEventListener('resize', handleResize)
  }
}

// 更新图表
const updateChart = () => {
  if (!chart.value || !props.bars || !Array.isArray(props.bars) || props.bars.length === 0) return
  
  // 过滤掉无效数据
  const validBars = props.bars.filter((item: any) => 
    item.open !== undefined && 
    item.high !== undefined && 
    item.low !== undefined && 
    item.close !== undefined &&
    !isNaN(item.open) &&
    !isNaN(item.high) &&
    !isNaN(item.low) &&
    !isNaN(item.close)
  )
  
  if (validBars.length === 0) return
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      },
      formatter: (params: any) => {
        const param = params[0]
        const data = param.data
        return `
          时间: ${param.name}<br/>
          开盘: ${data[1] !== undefined ? data[1].toFixed(3) : 'N/A'}<br/>
          收盘: ${data[2] !== undefined ? data[2].toFixed(3) : 'N/A'}<br/>
          最低: ${data[3] !== undefined ? data[3].toFixed(3) : 'N/A'}<br/>
          最高: ${data[4] !== undefined ? data[4].toFixed(3) : 'N/A'}
        `
      }
    },
    grid: {
      left: '10%',
      right: '10%',
      bottom: '15%'
    },
    xAxis: {
      type: 'category',
      data: validBars.map((item: any) => item.time || item.date || ''),
      scale: true,
      boundaryGap: false,
      axisLine: { onZero: false },
      splitLine: { show: false },
      min: 'dataMin',
      max: 'dataMax'
    },
    yAxis: {
      scale: true,
      splitArea: {
        show: true
      }
    },
    dataZoom: [
      {
        type: 'inside',
        start: 50,
        end: 100
      },
      {
        show: true,
        type: 'slider',
        top: '90%',
        start: 50,
        end: 100
      }
    ],
    series: [
      {
        type: 'candlestick',
        data: validBars.map((item: any) => [
          item.time || item.date || '',
          item.open !== undefined ? parseFloat(item.open) : 0,
          item.close !== undefined ? parseFloat(item.close) : 0,
          item.low !== undefined ? parseFloat(item.low) : 0,
          item.high !== undefined ? parseFloat(item.high) : 0
        ]).filter((item: any) => 
          item[1] !== undefined && 
          item[2] !== undefined && 
          item[3] !== undefined && 
          item[4] !== undefined &&
          !isNaN(item[1]) &&
          !isNaN(item[2]) &&
          !isNaN(item[3]) &&
          !isNaN(item[4])
        ),
        itemStyle: {
          color: '#ec0000',
          color0: '#00da3c',
          borderColor: '#8A0000',
          borderColor0: '#008F28'
        }
      }
    ]
  }
  
  chart.value.setOption(option, true)
}

// 处理窗口大小变化
const handleResize = () => {
  if (chart.value) {
    chart.value.resize()
  }
}

// 组件挂载
onMounted(() => {
  nextTick(() => {
    initChart()
  })
})

// 组件卸载
onUnmounted(() => {
  if (chart.value) {
    chart.value.dispose()
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="kline-chart-section">
    <div class="header">
      <h3>{{ name }} ({{ symbol }})</h3>
      <div class="controls">
        <select v-model="localKCategory" @change="handleCategoryChange(localKCategory)">
          <option value="1m">1分钟</option>
          <option value="5m">5分钟</option>
          <option value="15m">15分钟</option>
          <option value="30m">30分钟</option>
          <option value="60m">60分钟</option>
          <option value="day">日线</option>
          <option value="week">周线</option>
          <option value="month">月线</option>
        </select>
      </div>
    </div>
    <div class="chart-container">
      <div v-if="loading" class="loading">加载中...</div>
      <div ref="chartRef" class="chart"></div>
    </div>
  </div>
</template>

<style scoped>
.kline-chart-section {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #e0e0e0;
}

.controls select {
  padding: 5px;
  border-radius: 4px;
  border: 1px solid #ccc;
}

.chart-container {
  flex: 1;
  position: relative;
}

.chart {
  width: 100%;
  height: 100%;
}

.loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
}
</style>