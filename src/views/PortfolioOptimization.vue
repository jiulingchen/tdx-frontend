<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'

interface Weight { symbol: string; w: number }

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
</script>

<template>
  <div class="page">
    <h2>组合优化展示</h2>
    
    <div class="metrics">
      <div class="m-item">
        <div class="k">组合夏普</div>
        <div class="v">1.24</div>
      </div>
      <div class="m-item">
        <div class="k">最大回撤</div>
        <div class="v">-8.7%</div>
      </div>
      <div class="m-item">
        <div class="k">年化收益</div>
        <div class="v">15.3%</div>
      </div>
      <div class="m-item">
        <div class="k">跟踪误差</div>
        <div class="v">3.2%</div>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <h3>风险平价权重</h3>
        <div ref="weightsChart" class="chart"></div>
        <div class="weights">
          <div v-for="w in riskParity" :key="w.symbol" class="wrow">
            <div class="label">{{ w.symbol }}</div>
            <div class="barwrap"><div class="bar" :style="{ width: `${w.w*100}%` }"></div></div>
            <div class="val">{{ (w.w*100).toFixed(1) }}%</div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <h3>多因子优化前沿</h3>
        <div ref="frontierChart" class="chart"></div>
      </div>

      <div class="card">
        <h3>权重分配详情</h3>
        <table class="table">
          <thead>
            <tr><th>标的</th><th>权重</th><th>贡献度</th></tr>
          </thead>
          <tbody>
            <tr v-for="w in riskParity" :key="w.symbol">
              <td>{{ w.symbol }}</td>
              <td>{{ (w.w*100).toFixed(1) }}%</td>
              <td>{{ (w.w*Math.random()*100).toFixed(1) }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page { padding: 16px; }
.metrics { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px; margin-bottom: 12px; }
.m-item { border: 1px solid #eee; border-radius: 10px; padding: 10px; background: var(--el-bg-color, #fff); }
.m-item .k { color: #666; font-size: 12px; }
.m-item .v { font-size: 20px; font-weight: 700; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 12px; }
.card { border: 1px solid #eee; border-radius: 10px; padding: 12px; background: var(--el-bg-color, #fff); }
.chart { width: 100%; height: 220px; margin-bottom: 12px; }
.weights { display: flex; flex-direction: column; gap: 8px; }
.wrow { display: grid; grid-template-columns: 140px 1fr 80px; align-items: center; gap: 8px; }
.barwrap { background: #f1f5f9; border-radius: 999px; height: 10px; }
.bar { background: #10b981; height: 10px; border-radius: 999px; }
.table { width: 100%; border-collapse: collapse; margin-top: 8px; }
.table th, .table td { border: 1px solid #eee; padding: 6px 8px; text-align: left; }
</style> 