<template>
  <div class="market-page">
    <el-card>
      <template #header>
        <div class="toolbar">
          <el-input v-model="symbol" placeholder="输入股票代码，如 000001" style="width: 200px;" />
          <el-select v-model="timeframe" style="width: 160px;" class="ml8">
            <el-option label="实时(模拟)" value="rt" />
            <el-option label="日K" value="day" />
            <el-option label="周K" value="week" />
          </el-select>
          <el-input-number v-model="limit" :min="50" :max="800" class="ml8" />
          <el-button type="primary" class="ml8" :loading="loading" @click="loadData">加载</el-button>
        </div>
      </template>
      <div ref="chartRef" class="chart"></div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import * as echarts from 'echarts'

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

const symbol = ref('000001')
const timeframe = ref<'rt' | 'day' | 'week'>('day')
const limit = ref(200)
const loading = ref(false)
let rtTimer: number | undefined

function initChart() {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value)
  chart.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: [] },
    yAxis: { scale: true },
    dataZoom: [{ type: 'inside' }, { type: 'slider' }],
    series: [{ type: 'candlestick', data: [] }],
  })
}

function setData(dates: string[], candles: number[][]) {
  if (!chart) return
  chart.setOption({ xAxis: { data: dates }, series: [{ data: candles }] })
}

async function fetchOhlcv(): Promise<{ dates: string[]; candles: number[][] }> {
  const base = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
  // 后端多市场OHLCV接口（示例）：/api/multi-market/api/multi-market/ohlcv?symbol=...&limit=...
  const url = `${base}/api/multi-market/api/multi-market/ohlcv?symbol=${encodeURIComponent(symbol.value)}&limit=${limit.value}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  // 期望返回 { bars: [{time, open, high, low, close}, ...] } 或类似
  const json = await res.json().catch(() => ({}))
  const bars = (json.bars || json.data || []).slice(-limit.value)
  if (!bars || !Array.isArray(bars) || bars.length === 0) {
    // 退化：生成演示数据
    const now = Date.now()
    const dates: string[] = []
    const candles: number[][] = []
    let last = 10
    for (let i = 0; i < limit.value; i++) {
      const open = last + (Math.random() - 0.5)
      const close = open + (Math.random() - 0.5)
      const high = Math.max(open, close) + Math.random() * 0.5
      const low = Math.min(open, close) - Math.random() * 0.5
      dates.push(new Date(now - (limit.value - i) * 86400000).toISOString().slice(0, 10))
      candles.push([open, close, low, high].map(n => Number(n.toFixed(2))))
      last = close
    }
    return { dates, candles }
  }
  const dates = bars.map((b: any) => b.time || b.timestamp || b.date || b.t)
  const candles = bars.map((b: any) => [b.open, b.close, b.low, b.high])
  return { dates, candles }
}

async function loadData() {
  loading.value = true
  try {
    const { dates, candles } = await fetchOhlcv()
    setData(dates, candles)
    if (timeframe.value === 'rt') startRealtime()
    else stopRealtime()
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

function startRealtime() {
  stopRealtime()
  rtTimer = window.setInterval(async () => {
    try {
      const { dates, candles } = await fetchOhlcv()
      setData(dates, candles)
    } catch (e) {
      console.error(e)
    }
  }, 5000)
}

function stopRealtime() {
  if (rtTimer) {
    clearInterval(rtTimer)
    rtTimer = undefined
  }
}

watch(timeframe, () => {
  loadData()
})

onMounted(() => {
  initChart()
  loadData()
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (chart) {
    chart.dispose()
    chart = null
  }
  stopRealtime()
})

function resize() {
  chart?.resize()
}
</script>

<style scoped>
.market-page { padding: 8px; }
.toolbar { display: flex; align-items: center; gap: 8px; }
.ml8 { margin-left: 8px; }
.chart { width: 100%; height: 520px; }
</style> 