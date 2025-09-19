<script setup lang="ts">
import { onMounted, ref, onBeforeUnmount } from 'vue'
import echarts from '../utils/echarts'

interface HeatCell { row: string; col: string; value: number }

const factors = ['Alpha1', 'Alpha5', 'Alpha10', 'Momentum', 'Volatility']
const assets = ['000001.SZ', '000002.SZ', '000333.SZ', '600519.SH']
const heatmap = ref<HeatCell[]>([])
const icSeries = ref<Array<{ t: string; ic: number }>>([])
const corr = ref<number[][]>([])
const varChart = ref<HTMLDivElement | null>(null)
let varChartInstance: echarts.EChartsType | null = null

const gen = () => {
  heatmap.value = []
  for (const a of assets) {
    for (const f of factors) {
      heatmap.value.push({ row: a, col: f, value: Number(((Math.random()-0.5)*2).toFixed(2)) })
    }
  }
  icSeries.value = new Array(60).fill(0).map((_, i) => ({ t: `T${i+1}`, ic: Number(((Math.random()-0.5)*0.4).toFixed(3)) }))
  const n = factors.length
  const m: number[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => 0))
  for (let i=0;i<n;i++) {
    for (let j=0;j<n;j++) {
      m[i][j] = i===j ? 1 : Number(((Math.random()-0.5)*0.8).toFixed(2))
    }
  }
  corr.value = m
  renderVaR()
}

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
        style: { text: `VaR(95%): ${(var95*100).toFixed(2)}%`, fontSize: 12, fill: '#ef4444' }
      },
      {
        type: 'text',
        left: '12%',
        top: '25%',
        style: { text: `CVaR(95%): ${(cvar95*100).toFixed(2)}%`, fontSize: 12, fill: '#ef4444' }
      }
    ]
  })
}

function resize() {
  varChartInstance?.resize()
}

onMounted(() => {
  gen()
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (varChartInstance) { varChartInstance.dispose(); varChartInstance = null }
})
</script>

<template>
  <div class="page">
    <h2>因子暴露与风控指标</h2>
    
    <div class="metrics">
      <div class="m-item">
        <div class="k">最大回撤</div>
        <div class="v">-12.5%</div>
      </div>
      <div class="m-item">
        <div class="k">VaR(95%)</div>
        <div class="v">-2.3%</div>
      </div>
      <div class="m-item">
        <div class="k">CVaR(95%)</div>
        <div class="v">-3.8%</div>
      </div>
      <div class="m-item">
        <div class="k">信息比率</div>
        <div class="v">0.85</div>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <h3>因子暴露热力图</h3>
        <div class="heat">
          <div class="row head">
            <div class="cell empty"></div>
            <div class="cell head" v-for="f in factors" :key="f">{{ f }}</div>
          </div>
          <div class="row" v-for="a in assets" :key="a">
            <div class="cell head">{{ a }}</div>
            <div class="cell" v-for="f in factors" :key="f"
                 :style="{ background: `rgba(59,130,246,${(heatmap.find(h=>h.row===a && h.col===f)?.value ?? 0 + 1)/2})` }">
              {{ heatmap.find(h=>h.row===a && h.col===f)?.value ?? 0 }}
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>IC 序列</h3>
        <div class="chart">
          <svg viewBox="0 0 400 160">
            <polyline :points="icSeries.map((p, i) => `${(i/(icSeries.length-1))*400},${80 - p.ic*300}`).join(' ')" fill="none" stroke="#10b981" stroke-width="2" />
          </svg>
        </div>
      </div>

      <div class="card">
        <h3>因子相关矩阵</h3>
        <table class="table">
          <thead>
            <tr>
              <th></th>
              <th v-for="f in factors" :key="f">{{ f }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in corr" :key="i">
              <td class="head">{{ factors[i] }}</td>
              <td v-for="(v, j) in row" :key="j" :class="['val', { diag: i===j }]">{{ v.toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <h3>风险分布 (VaR/CVaR)</h3>
        <div ref="varChart" class="chart"></div>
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
.heat { overflow: auto; }
.row { display: grid; grid-template-columns: 160px repeat(5, 100px); }
.cell { border: 1px solid #eee; padding: 4px; text-align: center; }
.cell.head { background: #f1f5f9; font-weight: 600; }
.cell.empty { background: transparent; border: none; }
.chart { width: 100%; height: 180px; }
.table { width: 100%; border-collapse: collapse; }
.table th, .table td { border: 1px solid #eee; padding: 6px 8px; text-align: center; }
.val.diag { background: #f8fafc; font-weight: 600; }
</style> 