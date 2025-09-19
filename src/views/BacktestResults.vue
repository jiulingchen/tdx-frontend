<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useBacktestStore } from '../stores/backtest'
import { ElCard, ElRow, ElCol, ElDivider } from 'element-plus'
import echarts from '../utils/echarts'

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
  const labels = Array.from({ length: bins }, (_, i) => `${((minR + i*width)*100).toFixed(1)}%`)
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
</script>

<template>
  <div class="page">
    <h2>回测结果</h2>
    <div v-if="!store.result" class="empty">暂无结果，请先在"回测配置"运行回测。</div>
    <template v-else>
      <div class="metrics">
        <div class="m-item"><div class="k">年化收益</div><div class="v">{{ metrics?.annReturn }}%</div></div>
        <div class="m-item"><div class="k">最大回撤</div><div class="v">{{ metrics?.maxDD }}%</div></div>
        <div class="m-item"><div class="k">夏普比率</div><div class="v">{{ metrics?.sharpe }}</div></div>
        <div class="m-item"><div class="k">胜率</div><div class="v">{{ metrics?.winRate }}%</div></div>
      </div>
      <div class="grid">
        <div class="card">
          <h3>收益曲线</h3>
          <div ref="chartRef" class="chart"></div>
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