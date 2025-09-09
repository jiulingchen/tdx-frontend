<script setup lang="ts">
import { onMounted, ref, computed, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { strategyModuleApi as strategyApi } from '../modules/strategy'
import type { StrategyInfo, StrategySignal } from '../modules/strategy/strategy'
import DynamicParamsForm from '../components/DynamicParamsForm.vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, DataZoomComponent, LegendComponent } from 'echarts/components'
use([CanvasRenderer, LineChart, BarChart, GridComponent, TooltipComponent, DataZoomComponent, LegendComponent])
import * as echarts from 'echarts/core'
import { sanitizeFilename } from '../utils/security'

const route = useRoute()
const name = computed(() => String(route.params.name || ''))
const loading = ref(false)
const item = ref<StrategyInfo | null>(null)
const formModel = ref<Record<string, any>>({})

const running = ref(false)
const runError = ref<string | null>(null)
const signals = ref<StrategySignal[]>([])
const validateErrors = ref<string[]>([])

// charts
const timelineRef = ref<HTMLDivElement | null>(null)
const distRef = ref<HTMLDivElement | null>(null)
let timelineChart: echarts.ECharts | null = null
let distChart: echarts.ECharts | null = null

onMounted(async () => {
  loading.value = true
  try {
    const res = await strategyApi.listDetail()
    item.value = (res.items || []).find((x) => x.name === name.value) || null
  } finally {
    loading.value = false
  }
})

const validate = (): boolean => {
  validateErrors.value = []
  if (!item.value || !item.value.params) return true
  for (const [key, field] of Object.entries(item.value.params)) {
    if (field.required) {
      const v = (formModel.value as any)[key]
      const isEmpty = v === undefined || v === null || (typeof v === 'string' && v.trim() === '')
      if (isEmpty) validateErrors.value.push(`${key} 为必填项`)
    }
    if ((field.type === 'number' || field.type === 'integer') && (formModel.value as any)[key] !== undefined) {
      const n = Number((formModel.value as any)[key])
      if (Number.isNaN(n)) validateErrors.value.push(`${key} 必须为数字`)
    }
  }
  return validateErrors.value.length === 0
}

const onSubmit = async (v: Record<string, any>) => {
  if (!item.value) return
  formModel.value = v
  if (!validate()) return
  running.value = true
  runError.value = null
  signals.value = []
  try {
    const payload = {
      model_name: item.value.name,
      symbols: (v.symbols as string[]) || ['000001.SZ'],
      market: (v.market as string) || 'cn',
      params: v,
    }
    const res = await strategyApi.run(payload)
    const arr = (res.items as StrategySignal[]) || []
    signals.value = arr
    renderCharts()
  } catch (e: any) {
    const details = e?.details
    if (details?.errors && Array.isArray(details.errors)) {
      const msgs = details.errors.map((er: any) => er.message || JSON.stringify(er)).join('; ')
      runError.value = `${e?.message || '运行失败'}：${msgs}`
    } else if (typeof details === 'string') {
      runError.value = `${e?.message || '运行失败'}：${details}`
    } else if (details?.message) {
      runError.value = details.message
    } else {
      runError.value = e?.message || '运行失败'
    }
  } finally {
    running.value = false
  }
}

const downloadJSON = () => {
  const blob = new Blob([JSON.stringify(signals.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = sanitizeFilename(`${name.value}-signals.json`)
  a.click()
  URL.revokeObjectURL(url)
}

const downloadCSV = () => {
  const rows = [['symbol', 'market', 'signal', 'confidence', 'timestamp']]
  for (const s of signals.value) {
    rows.push([
      s.symbol,
      s.market,
      s.signal,
      s.confidence != null ? String(s.confidence) : '',
      s.timestamp || '',
    ])
  }
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = sanitizeFilename(`${name.value}-signals.csv`)
  a.click()
  URL.revokeObjectURL(url)
}

function renderCharts() {
  // timeline: count per day
  const byDay = new Map<string, number>()
  for (const s of signals.value) {
    const d = (s.timestamp || '').slice(0, 10) || '未知'
    byDay.set(d, (byDay.get(d) || 0) + 1)
  }
  const days = Array.from(byDay.keys()).sort()
  const counts = days.map(d => byDay.get(d) || 0)
  if (timelineRef.value && !timelineChart) timelineChart = echarts.init(timelineRef.value)
  timelineChart?.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: days },
    yAxis: { type: 'value' },
    dataZoom: [{ type: 'inside' }, { type: 'slider' }],
    series: [{ type: 'bar', data: counts, name: '信号数量' }],
  })

  // confidence histogram
  const conf = signals.value.map(s => typeof s.confidence === 'number' ? s.confidence! : NaN).filter(v => !Number.isNaN(v))
  const bins = 10
  const edges = Array.from({ length: bins + 1 }, (_, i) => i / bins)
  const hist = Array.from({ length: bins }, () => 0)
  for (const v of conf) {
    const idx = Math.min(bins - 1, Math.max(0, Math.floor(v * bins)))
    hist[idx]++
  }
  const labels = edges.slice(0, -1).map((e, i) => `${(e*100).toFixed(0)}-${(edges[i+1]*100).toFixed(0)}%`)
  if (distRef.value && !distChart) distChart = echarts.init(distRef.value)
  distChart?.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: labels },
    yAxis: { type: 'value' },
    series: [{ type: 'line', data: hist, name: '置信度直方', smooth: true, showSymbol: false }],
  })
}

function resize() {
  timelineChart?.resize()
  distChart?.resize()
}

onMounted(() => {
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (timelineChart) { timelineChart.dispose(); timelineChart = null }
  if (distChart) { distChart.dispose(); distChart = null }
})

watch(signals, () => { renderCharts() })
</script>

<template>
  <div class="page">
    <div v-if="loading" class="loading">加载中...</div>
    <template v-else>
      <div v-if="!item" class="empty">未找到策略：{{ name }}</div>
      <div v-else class="detail">
        <h2>{{ item.name }}</h2>
        <p class="desc">{{ item.description || '—' }}</p>
        <div class="meta">
          <span v-if="item.version">v{{ item.version }}</span>
          <span v-if="item.author">By {{ item.author }}</span>
          <span class="chip" :class="{ builtin: item.is_builtin }">{{ item.is_builtin ? '内置' : '插件' }}</span>
        </div>
        <div class="tags">
          <span v-for="t in item.tags || []" :key="t" class="tag">#{{ t }}</span>
        </div>
        <section v-if="item.params && Object.keys(item.params).length" class="box">
          <h3>参数</h3>
          <DynamicParamsForm :params="item.params" v-model="formModel" @submit="onSubmit" />
          <div v-if="validateErrors.length" class="error">
            <div v-for="(e, idx) in validateErrors" :key="idx">{{ e }}</div>
          </div>
        </section>

        <section class="box run-panel">
          <h3>运行面板</h3>
          <div class="tips">请在上方填写参数后点击“提交参数”触发运行。</div>
          <div class="state" v-if="running">正在运行...</div>
          <div class="error" v-if="runError">{{ runError }}</div>
          <div v-if="signals.length" class="results">
            <div class="actions">
              <button @click="downloadJSON">下载 JSON</button>
              <button @click="downloadCSV">下载 CSV</button>
            </div>
            <div class="charts">
              <div ref="timelineRef" class="chart"></div>
              <div ref="distRef" class="chart small"></div>
            </div>
            <table class="table">
              <thead>
                <tr>
                  <th>标的</th><th>市场</th><th>信号</th><th>置信度</th><th>时间</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(s, idx) in signals" :key="idx">
                  <td>{{ s.symbol }}</td>
                  <td>{{ s.market }}</td>
                  <td>{{ s.signal }}</td>
                  <td>{{ s.confidence ?? '' }}</td>
                  <td>{{ s.timestamp || '' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section v-if="item.examples && item.examples.length" class="box">
          <h3>示例</h3>
          <ul>
            <li v-for="(ex, idx) in item.examples" :key="idx">
              <span class="muted">{{ ex.title || '示例' }}：</span>
              <code>{{ JSON.stringify(ex.params) }}</code>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page { padding: 16px; }
.loading { padding: 24px; }
.empty { padding: 24px; color: #999; }
.detail { border: 1px solid #eee; border-radius: 10px; padding: 16px; background: var(--el-bg-color, #fff); }
.desc { color: #666; }
.meta { color: #999; display: flex; gap: 8px; font-size: 12px; align-items: center; }
.chip { font-size: 12px; padding: 2px 8px; border-radius: 999px; background: #eef; }
.chip.builtin { background: #e7f7ee; }
.tags { margin: 8px 0; display: flex; gap: 6px; flex-wrap: wrap; }
.tag { background: #f4f4f5; color: #555; padding: 2px 6px; border-radius: 6px; font-size: 12px; }
.box { margin-top: 12px; }
.muted { color: #888; }
.run-panel .tips { color: #888; margin-bottom: 8px; }
.error { color: #c33; background: #fdecec; border: 1px solid #f5c2c2; padding: 8px 10px; border-radius: 8px; margin-top: 8px; }
.table { width: 100%; border-collapse: collapse; margin-top: 8px; }
.table th, .table td { border: 1px solid #eee; padding: 6px 8px; text-align: left; }
.actions { display: flex; gap: 8px; margin: 8px 0; }
.charts { display: grid; grid-template-columns: 2fr 1fr; gap: 12px; margin: 8px 0; }
.chart { width: 100%; height: 280px; }
.chart.small { height: 220px; }
</style> 