import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as echarts from 'echarts'

export function useChart() {
  const elRef = ref<HTMLDivElement | null>(null)
  let instance: echarts.ECharts | null = null

  const init = () => {
    if (!elRef.value) return
    instance = echarts.init(elRef.value)
    window.addEventListener('resize', resize)
  }

  const setOption = (option: echarts.EChartsOption, replace = false) => {
    if (!instance) return
    instance.setOption(option, replace)
  }

  const resize = () => { instance?.resize() }

  const dispose = () => {
    window.removeEventListener('resize', resize)
    instance?.dispose()
    instance = null
  }

  onMounted(init)
  onBeforeUnmount(dispose)

  return { elRef, setOption, resize, dispose, get chart() { return instance } }
}
