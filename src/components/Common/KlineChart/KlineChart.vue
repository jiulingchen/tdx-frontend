<template>
  <div class="kline-chart-container">
    <div ref="chartContainerRef" class="kline-chart-wrapper">
      <div v-if="!isChartReady" class="kline-chart-placeholder">
        <el-skeleton animated>
          <template #template>
            <el-skeleton-item variant="rect" class="kline-chart" />
          </template>
        </el-skeleton>
      </div>
      <!-- 始终渲染图表容器，通过条件控制显示内容 -->
      <div ref="chartRef" class="kline-chart"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useKlineChart } from './useKlineChart'
import type { KlineChartProps, KlineChartEmits } from './types'

const props = defineProps<KlineChartProps>()
const emit = defineEmits<KlineChartEmits>()

// 使用模板引用
const chartContainerRef = ref<HTMLDivElement | null>(null)
const chartRef = ref<HTMLDivElement | null>(null)

// KlineChart组件初始化

// 使用组合式函数，传递所有必要的props
const {
  isChartReady,
  renderKline,
  resizeChart
} = useKlineChart(props, emit)

// 监听数据变化并重新渲染
watch(() => [props.bars, props.isDark, props.kCategory], () => {
  // 使用防抖渲染避免频繁调用
  debouncedRender()
}, { deep: true })

  // 专门监听 props.bars 的变化
  watch(() => props.bars, (newBars, oldBars) => {
    if (newBars !== oldBars) {
      nextTick(() => {
        if (chartRef.value) {
          renderKline(chartRef.value)
        }
      })
    }
  }, { deep: true })

  // 防抖处理，避免频繁调用
  let renderTimeout: NodeJS.Timeout | null = null
  const debouncedRender = () => {
    if (renderTimeout) {
      clearTimeout(renderTimeout)
    }
    renderTimeout = setTimeout(() => {
      if (chartRef.value) {
        renderKline(chartRef.value)
      }
    }, 100)
  }

// 监听DOM变化并重新渲染
watch(chartRef, () => {
  // 图表引用变化监听触发
  
  if (chartRef.value) {
    nextTick(() => {
      renderKline(chartRef.value)
    })
  }
})

// 窗口大小变化处理函数
let resizeTimeoutId: number | null = null
const handleResize = () => {
  if (isChartReady.value && resizeChart) {
    // 使用防抖处理，避免频繁调用
    if (resizeTimeoutId) clearTimeout(resizeTimeoutId)
    resizeTimeoutId = window.setTimeout(() => {
      resizeChart()
    }, 100)
  }
}

// ResizeObserver 用于监听容器大小变化
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  // KlineChart组件挂载
  
  // 确保DOM已渲染后再初始化图表
  nextTick(() => {
    // 延迟一段时间确保DOM完全渲染
    setTimeout(() => {
      if (chartRef.value) {
        // 组件挂载后渲染K线图
        renderKline(chartRef.value)
      }
      
      // 初始化ResizeObserver监听容器大小变化
      if (chartContainerRef.value && window.ResizeObserver) {
        resizeObserver = new ResizeObserver((entries) => {
          for (const _ of entries) {
            // 当容器大小变化时，调整图表大小
            if (isChartReady.value && resizeChart) {
              if (resizeTimeoutId) clearTimeout(resizeTimeoutId)
              resizeTimeoutId = window.setTimeout(() => {
                resizeChart()
              }, 50) // 更短的延迟，因为ResizeObserver更精确
            }
          }
        })
        resizeObserver.observe(chartContainerRef.value)
      }
    }, 100)
  })
  
  // 添加窗口大小变化监听（作为备用方案）
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  // KlineChart组件卸载
  
  // 清理资源的操作在useKlineChart中已经处理
  // 移除窗口大小变化监听
  window.removeEventListener('resize', handleResize)
  if (resizeTimeoutId) {
    clearTimeout(resizeTimeoutId)
  }
  
  // 清理ResizeObserver
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
})
</script>

<style scoped>
.kline-chart-container {
  width: 100%;
  height: 100%;
}

.kline-chart-wrapper {
  width: 100%;
  height: 720px;
}

.kline-chart {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(228, 231, 237, 0.6);
  background: rgba(255, 255, 255, 0.8); /* 白色背景，80%透明度 */
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0.2, 1, 1);
}

.kline-chart::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #409eff, #6495ed, #87ceeb);
  opacity: 0.8;
  z-index: 1;
}

.kline-chart:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
  border-color: rgba(64, 158, 255, 0.4);
}

.kline-chart:hover::before {
  opacity: 1;
}

.kline-chart-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.8); /* 白色背景，80%透明度 */
}

/* 响应式高度 */
@media (max-width: 1200px) {
  .kline-chart-wrapper {
    height: 560px;
  }
}

@media (max-width: 992px) {
  .kline-chart-wrapper {
    height: 480px;
  }
}

@media (max-width: 768px) {
  .kline-chart-wrapper {
    height: 420px;
  }
}

@media (max-width: 576px) {
  .kline-chart-wrapper {
    height: 360px;
  }
}
</style>