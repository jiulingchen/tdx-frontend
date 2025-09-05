<script setup lang="ts">
import { onMounted, ref, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { useBacktestStore } from '../stores/backtest'

const store = useBacktestStore()
const equityRef = ref<HTMLDivElement | null>(null)
const ddRef = ref<HTMLDivElement | null>(null)
const distRef = ref<HTMLDivElement | null>(null)
let eqChart: echarts.ECharts | null = null
let ddChart: echarts.ECharts | null = null
let distChart: echarts.ECharts | null = null

function render() {
  const res = store.result
  if (!res) return
  const dates = res.equity.map(e => e.t)
  const eq = res.equity.map(e => e.equity)
  const dd = res.equity.map(e => e.dd)

  if (equityRef.value && !eqChart) eqChart = echarts.init(equityRef.value)
  eqChart?.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    dataZoom: [{ type: 'inside' }, { type: 'slider' }],
    series: [{ type: 'line', data: eq, name: 'Equity', smooth: true, showSymbol: false }],
  })

  if (ddRef.value && !ddChart) ddChart = echarts.init(ddRef.value)
  ddChart?.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => `${(-v*100).toFixed(0)}%` } },
    series: [{ type: 'line', data: dd, name: 'Drawdown', smooth: true, showSymbol: false, lineStyle: { color: '#ef4444' } }],
  })

  const returns = res.trades.map(t => t.ret)
  const bins = 20
  const minR = Math.min(...returns, -0.2)
  const maxR = Math.max(...returns, 0.2)
  const width = (maxR - minR) / bins
  const hist = Array.from({ length: bins }, () => 0)
  for (const r of returns) {
    const idx = Math.min(bins - 1, Math.max(0, Math.floor((r - minR) / width)))
    hist[idx]++
  }
  const labels = Array.from({ length: bins }, (_, i) => `${((minR + i*width)*100).toFixed(1)}%`)
  if (distRef.value && !distChart) distChart = echarts.init(distRef.value)
  distChart?.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: labels },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: hist, name: '收益分布' }],
  })
}

function resize() {
  eqChart?.resize(); ddChart?.resize(); distChart?.resize()
}

onMounted(() => {
  render()
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (eqChart) { eqChart.dispose(); eqChart = null }
  if (ddChart) { ddChart.dispose(); ddChart = null }
  if (distChart) { distChart.dispose(); distChart = null }
})
</script>

<template>
  <div class="page">
    <h2>回测结果</h2>
    <div v-if="!store.result" class="empty">暂无结果，请先在“回测配置”运行回测。</div>
    <template v-else>
      <div class="metrics">
        <div class="m-item"><div class="k">年化收益</div><div class="v">{{ store.result.metrics.annReturn }}%</div></div>
        <div class="m-item"><div class="k">最大回撤</div><div class="v">{{ store.result.metrics.maxDD }}%</div></div>
        <div class="m-item"><div class="k">夏普比率</div><div class="v">{{ store.result.metrics.sharpe }}</div></div>
        <div class="m-item"><div class="k">胜率</div><div class="v">{{ store.result.metrics.winRate }}%</div></div>
      </div>
      <div class="grid">
        <div class="card">
          <h3>收益曲线</h3>
          <div ref="equityRef" class="chart"></div>
        </div>
        <div class="card">
          <h3>回撤</h3>
          <div ref="ddRef" class="chart"></div>
        </div>
        <div class="card">
          <h3>收益分布</h3>
          <div ref="distRef" class="chart"></div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page { padding: 16px; }
.empty { padding: 16px; color: #888; }
.metrics { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px; margin-bottom: 12px; }
.m-item { border: 1px solid #eee; border-radius: 10px; padding: 10px; background: var(--el-bg-color, #fff); }
.m-item .k { color: #666; font-size: 12px; }
.m-item .v { font-size: 20px; font-weight: 700; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 12px; }
.card { border: 1px solid #eee; border-radius: 10px; padding: 12px; background: var(--el-bg-color, #fff); }
.chart { width: 100%; height: 220px; }
</style> 