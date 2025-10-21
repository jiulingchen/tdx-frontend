<template>
  <div class="cb-component-card">
    <div class="cb-component-header">
      <div class="cb-header-left">
        <el-icon class="cb-header-icon"><TrendCharts /></el-icon>
        <div class="cb-header-text">
          <span class="cb-header-title">K线图表</span>
          <span class="cb-header-subtitle">{{ name }} ({{ symbol }})</span>
        </div>
      </div>
      <div class="cb-header-right">
        <el-select
          v-model="localKCategory"
          size="small"
          style="width: 120px"
          @change="handleCategoryChange"
        >
          <el-option label="日K" value="day" />
          <el-option label="周K" value="week" />
          <el-option label="月K" value="month" />
        </el-select>
      </div>
    </div>
    <div class="cb-component-content">
      <div class="chart-container">
        <div v-if="loading" class="chart-loading">
          <el-skeleton animated />
        </div>
        <div v-else-if="!bars || bars.length === 0" class="chart-empty">
          <el-empty description="暂无K线图数据" />
        </div>
        <div v-else ref="chartRef" class="chart-wrapper"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { TrendCharts } from '@element-plus/icons-vue'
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
    updateChart()
  }
}, { deep: true })

// 处理分类变化
const handleCategoryChange = (value: string) => {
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
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    grid: {
      left: '10%',
      right: '10%',
      bottom: '15%'
    },
    xAxis: {
      type: 'category',
      data: props.bars.map((item: any) => item.time || item.date),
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
        data: props.bars.map((item: any) => [
          item.open !== undefined ? item.open : 0,
          item.close !== undefined ? item.close : 0,
          item.low !== undefined ? item.low : 0,
          item.high !== undefined ? item.high : 0
        ]),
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

<style scoped>
@import '@/assets/styles/components/CbComponents.css';

.chart-container {
  height: 400px;
  position: relative;
}

.chart-wrapper {
  width: 100%;
  height: 100%;
}

.chart-loading {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-empty {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>