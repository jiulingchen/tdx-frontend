import { onBeforeUnmount, onMounted, ref } from 'vue'
import echarts from '@/utils/echarts'

// 类型定义
export interface HeatCell { 
  row: string
  col: string
  value: number 
}

export function useFactorRisk() {
  // 响应式数据
  const factors = ['Alpha1', 'Alpha5', 'Alpha10', 'Momentum', 'Volatility']
  const assets = ['000001.SZ', '000002.SZ', '000333.SZ', '600519.SH']
  const heatmap = ref<HeatCell[]>([])
  const icSeries = ref<Array<{ t: string; ic: number }>>([])
  const corr = ref<number[][]>([])
  
  // 图表引用
  const varChart = ref<HTMLDivElement | null>(null)
  let varChartInstance: echarts.EChartsType | null = null

  // 生成数据
  const gen = () => {
    heatmap.value = []
    for (const a of assets) {
      for (const f of factors) {
        heatmap.value.push({ 
          row: a, 
          col: f, 
          value: Number(((Math.random() - 0.5) * 2).toFixed(2)) 
        })
      }
    }
    
    icSeries.value = new Array(60).fill(0).map((_, i) => ({ 
      t: `T${i + 1}`, 
      ic: Number(((Math.random() - 0.5) * 0.4).toFixed(3)) 
    }))
    
    const n = factors.length
    const m: number[][] = Array.from({ length: n }, () => 
      Array.from({ length: n }, () => 0)
    )
    
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        m[i][j] = i === j ? 1 : Number(((Math.random() - 0.5) * 0.8).toFixed(2))
      }
    }
    corr.value = m
    renderVaR()
  }

  // 渲染VaR图表
  function renderVaR() {
    if (!varChart.value) return
    if (!varChartInstance) varChartInstance = echarts.init(varChart.value)

    // Generate mock returns for VaR calculation
    const returns = Array.from({ length: 252 }, () => (Math.random() - 0.5) * 0.1)
    const sorted = returns.sort((a, b) => a - b)
    const var95 = sorted[Math.floor(0.05 * returns.length)]
    const var99 = sorted[Math.floor(0.01 * returns.length)]
    const cvar95 = sorted.slice(0, Math.floor(0.05 * returns.length)).reduce((s, v) => s + v, 0) / Math.floor(0.05 * returns.length)
    const cvar99 = sorted.slice(0, Math.floor(0.01 * returns.length)).reduce((s, v) => s + v, 0) / Math.floor(0.01 * returns.length)

    varChartInstance.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'value', name: 'Return %' },
      yAxis: { type: 'value', name: 'Frequency' },
      series: [
        {
          type: 'histogram',
          data: returns.map(r => r * 100),
          name: 'Returns',
          bins: 20,
          itemStyle: { color: '#3b82f6' }
        }
      ],
      graphic: [
        {
          type: 'line',
          left: '10%',
          top: '20%',
          style: { stroke: '#ef4444', lineWidth: 2, lineDash: [5, 5] },
          shape: { x1: 0, y1: 0, x2: 0, y2: 100 }
        },
        {
          type: 'text',
          left: '12%',
          top: '15%',
          style: { text: `VaR(95%): ${(var95 * 100).toFixed(2)}%`, fontSize: 12, fill: '#ef4444' }
        },
        {
          type: 'text',
          left: '12%',
          top: '25%',
          style: { text: `CVaR(95%): ${(cvar95 * 100).toFixed(2)}%`, fontSize: 12, fill: '#ef4444' }
        }
      ]
    })
  }

  // 调整图表大小
  function resize() {
    varChartInstance?.resize()
  }

  // 生命周期钩子
  onMounted(() => {
    gen()
    window.addEventListener('resize', resize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    if (varChartInstance) { 
      varChartInstance.dispose()
      varChartInstance = null 
    }
  })

  return {
    // 响应式数据
    factors,
    assets,
    heatmap,
    icSeries,
    corr,
    
    // 图表引用
    varChart,
    
    // 方法
    gen,
    renderVaR,
    resize
  }
}
