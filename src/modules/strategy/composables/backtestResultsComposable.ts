import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useBacktestStore } from '@/stores/backtest'
import echarts from '@/utils/echarts'

export function useBacktestResults() {
  const store = useBacktestStore()
  const chartRef = ref<HTMLElement | null>(null)
  const chart = ref<echarts.EChartsType | null>(null)
  const ddRef = ref<HTMLElement | null>(null)
  const ddChart = ref<echarts.EChartsType | null>(null)
  const distRef = ref<HTMLElement | null>(null)
  const distChart = ref<echarts.EChartsType | null>(null)

  const res = computed(() => store.result)
  const dates = computed(() => res.value?.equity.map(e => e.t) || [])
  const eq = computed(() => res.value?.equity.map(e => e.equity) || [])
  const dd = computed(() => res.value?.equity.map(e => e.dd) || [])
  const metrics = computed(() => res.value?.metrics)

  const returns = computed(() => res.value?.trades.map(t => t.ret) || [])

  function render() {
    if (!res.value) return

    if (chartRef.value && !chart.value) chart.value = echarts.init(chartRef.value)
    chart.value?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: dates.value },
      yAxis: { type: 'value' },
      dataZoom: [{ type: 'inside' }, { type: 'slider' }],
      series: [
        { type: 'line', data: eq.value, name: 'Equity', smooth: true, showSymbol: false },
        { type: 'line', data: dd.value, name: 'Drawdown', smooth: true, showSymbol: false, lineStyle: { color: '#ef4444' } },
      ],
    })

    const bins = 20
    const minR = Math.min(...returns.value, -0.2)
    const maxR = Math.max(...returns.value, 0.2)
    const width = (maxR - minR) / bins
    const hist = Array.from({ length: bins }, () => 0)
    for (const r of returns.value) {
      const idx = Math.min(bins - 1, Math.max(0, Math.floor((r - minR) / width)))
      hist[idx]++
    }
    const labels = Array.from({ length: bins }, (_, i) => `${((minR + i * width) * 100).toFixed(1)}%`)
    if (distRef.value && !distChart.value) distChart.value = echarts.init(distRef.value)
    distChart.value?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: labels },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: hist, name: '收益分布' }],
    })
  }

  function resize() {
    chart.value?.resize()
    ddChart.value?.resize()
    distChart.value?.resize()
  }

  onMounted(() => {
    render()
    window.addEventListener('resize', resize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    if (chart.value) { chart.value.dispose(); chart.value = null }
    if (ddChart.value) { ddChart.value.dispose(); ddChart.value = null }
    if (distChart.value) { distChart.value.dispose(); distChart.value = null }
  })

  return {
    store,
    chartRef,
    ddRef,
    distRef,
    res,
    metrics,
    render,
    resize
  }
}