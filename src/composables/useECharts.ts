import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import echarts from '@/utils/echarts'

export function useECharts(containerRef: any) {
  const chartInstance = ref<any>(null)
  const isInitialized = ref(false)

  const initChart = async () => {
    if (!containerRef.value || isInitialized.value) return

    await nextTick()
    chartInstance.value = echarts.init(containerRef.value)
    isInitialized.value = true
  }

  const setOption = (option: any) => {
    if (chartInstance.value) {
      chartInstance.value.setOption(option)
    }
  }

  const resize = () => {
    if (chartInstance.value) {
      chartInstance.value.resize()
    }
  }

  const dispose = () => {
    if (chartInstance.value) {
      chartInstance.value.dispose()
      chartInstance.value = null
      isInitialized.value = false
    }
  }

  onMounted(() => {
    initChart()
    window.addEventListener('resize', resize)
  })

  onUnmounted(() => {
    dispose()
    window.removeEventListener('resize', resize)
  })

  return {
    chartInstance,
    isInitialized,
    initChart,
    setOption,
    resize,
    dispose
  }
}