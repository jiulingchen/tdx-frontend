import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'

interface Weight { symbol: string; w: number }

export function usePortfolioOptimization() {
  const symbols = ['000001.SZ', '000002.SZ', '000333.SZ', '600519.SH']
  const riskParity = ref<Weight[]>([])
  const frontier = ref<Array<{ risk: number; ret: number }>>([])
  const weightsChart = ref<HTMLDivElement | null>(null)
  const frontierChart = ref<HTMLDivElement | null>(null)
  let weightsChartInstance: echarts.ECharts | null = null
  let frontierChartInstance: echarts.ECharts | null = null

  const gen = () => {
    const ws = symbols.map((s) => ({ symbol: s, w: Math.random() }))
    const sum = ws.reduce((a, b) => a + b.w, 0)
    riskParity.value = ws.map((x) => ({ symbol: x.symbol, w: Number((x.w / sum).toFixed(3)) }))
    frontier.value = new Array(25).fill(0).map((_, i) => ({ risk: 0.02 + i*0.01, ret: 0.01 + i*0.008 + (Math.random()-0.5)*0.01 }))
    renderCharts()
  }

  function renderCharts() {
    // Risk Parity Weights Chart
    if (weightsChart.value && !weightsChartInstance) weightsChartInstance = echarts.init(weightsChart.value)
    weightsChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          data: riskParity.value.map(w => ({ name: w.symbol, value: w.w })),
          emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
        }
      ]
    })

    // Efficient Frontier Chart
    if (frontierChart.value && !frontierChartInstance) frontierChartInstance = echarts.init(frontierChart.value)
    frontierChartInstance?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'value', name: 'Risk (Volatility)' },
      yAxis: { type: 'value', name: 'Return' },
      series: [
        {
          type: 'scatter',
          data: frontier.value.map(p => [p.risk, p.ret]),
          name: 'Portfolios',
          symbolSize: 6,
          itemStyle: { color: '#3b82f6' }
        }
      ]
    })
  }

  function resize() {
    weightsChartInstance?.resize()
    frontierChartInstance?.resize()
  }

  onMounted(() => {
    gen()
    window.addEventListener('resize', resize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    if (weightsChartInstance) { weightsChartInstance.dispose(); weightsChartInstance = null }
    if (frontierChartInstance) { frontierChartInstance.dispose(); frontierChartInstance = null }
  })

  return {
    riskParity,
    frontier,
    weightsChart,
    frontierChart,
    gen
  }
}