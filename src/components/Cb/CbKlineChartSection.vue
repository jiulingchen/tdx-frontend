<template>
  <el-card class="kline-chart-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          <div class="header-text">
            <span class="header-title">K线图</span>
            <span class="header-subtitle">{{ name }} ({{ symbol }})</span>
          </div>
        </div>
        <div class="header-right">
          <el-select
            v-model="localKCategory"
            size="small"
            style="width: 120px"
            @change="handleCategoryChange"
          >
            <el-option label="日K" value="daily" />
            <el-option label="周K" value="weekly" />
            <el-option label="月K" value="monthly" />
          </el-select>
        </div>
      </div>
    </template>
    <div class="chart-container">
      <div v-if="loading" class="chart-loading">
        <el-skeleton animated />
      </div>
      <div v-else-if="!bars || bars.length === 0" class="chart-empty">
        <el-empty description="暂无K线图数据" />
      </div>
      <div v-else ref="chartRef" class="chart-wrapper"></div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { TrendCharts } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsType } from 'echarts'

const props = defineProps<{
  symbol?: string
  name?: string
  kCategory?: string
  bars?: any[]
}>()

const emit = defineEmits<{
  (e: 'update:k-category', value: string): void
  (e: 'fetch-kline'): void
}>()

const chartRef = ref<HTMLDivElement | null>(null)
const chart = ref<EChartsType | null>(null)
const loading = ref(false)
const localKCategory = ref(props.kCategory || 'daily')

// 监听props变化
watch(() => props.kCategory, (newVal) => {
  localKCategory.value = newVal || 'daily'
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
  emit('fetch-kline')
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
      data: props.bars.map((item: any) => item.date),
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
          item.open,
          item.close,
          item.low,
          item.high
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
.kline-chart-card {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  position: relative;
  overflow: hidden;
}

.kline-chart-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.kline-chart-card:hover {
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8);
  margin-bottom: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 22px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.header-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  font-weight: 500;
}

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