<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import echarts from '../utils/echarts'

interface IntegrityMetric { key: string; value: number }
interface LogItem { time: string; level: 'INFO'|'WARN'|'ERROR'; message: string; source?: string }
interface DataQuality { date: string; missing: number; duplicate: number; invalid: number; total: number }

const integrity = ref<IntegrityMetric[]>([])
const missingRate = ref<number>(0)
const duplicateRate = ref<number>(0)
const logStats = ref<{ INFO: number; WARN: number; ERROR: number }>({ INFO: 0, WARN: 0, ERROR: 0 })
const logs = ref<LogItem[]>([])
const dataQuality = ref<DataQuality[]>([])
const errorTrend = ref<Array<{ date: string; count: number; level: string }>>([])

// Charts
const qualityChart = ref<HTMLDivElement | null>(null)
const trendChart = ref<HTMLDivElement | null>(null)
const sourceChart = ref<HTMLDivElement | null>(null)
let qualityChartInstance: echarts.ECharts | null = null
let trendChartInstance: echarts.ECharts | null = null
let sourceChartInstance: echarts.ECharts | null = null

function genMock() {
  integrity.value = [
    { key: '记录总数', value: 100000 },
    { key: '缺失字段条数', value: 1234 },
    { key: '异常值条数', value: 356 },
    { key: '重复记录条数', value: 210 },
    { key: '格式错误条数', value: 89 },
    { key: '时间范围异常', value: 156 },
  ]
  missingRate.value = 1.234
  duplicateRate.value = 0.21
  
  const info = Math.floor(200 + Math.random()*50)
  const warn = Math.floor(40 + Math.random()*20)
  const error = Math.floor(10 + Math.random()*10)
  logStats.value = { INFO: info, WARN: warn, ERROR: error }
  
  logs.value = Array.from({ length: 30 }).map((_, i) => ({
    time: new Date(Date.now() - i*60000).toISOString(),
    level: (['INFO','WARN','ERROR'] as const)[Math.floor(Math.random()*3)],
    message: `示例日志 ${i+1}: 处理任务 ${Math.floor(Math.random()*1000)}`,
    source: ['factor_engine', 'data_provider', 'strategy_runner', 'backtest_engine'][Math.floor(Math.random()*4)]
  }))
  
  // Generate 30 days of data quality metrics
  dataQuality.value = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - (29-i)*86400000).toISOString().slice(0, 10)
    const total = 100000 + Math.floor(Math.random()*50000)
    const missing = Math.floor(Math.random()*2000)
    const duplicate = Math.floor(Math.random()*500)
    const invalid = Math.floor(Math.random()*800)
    return { date, missing, duplicate, invalid, total }
  })
  
  // Generate error trend data
  errorTrend.value = Array.from({ length: 24 }, (_, i) => {
    const date = `${Math.floor(i/2)}:${(i%2)*30}`
    const count = Math.floor(Math.random()*20)
    const level = ['ERROR', 'WARN'][Math.floor(Math.random()*2)]
    return { date, count, level }
  })
  
  renderCharts()
}

function renderCharts() {
  // Data Quality Trend Chart
  if (qualityChart.value && !qualityChartInstance) qualityChartInstance = echarts.init(qualityChart.value)
  const dates = dataQuality.value.map(d => d.date)
  const missingData = dataQuality.value.map(d => (d.missing / d.total * 100).toFixed(2))
  const duplicateData = dataQuality.value.map(d => (d.duplicate / d.total * 100).toFixed(2))
  const invalidData = dataQuality.value.map(d => (d.invalid / d.total * 100).toFixed(2))
  
  qualityChartInstance?.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    legend: { data: ['缺失率', '重复率', '异常率'] },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    dataZoom: [{ type: 'inside' }, { type: 'slider' }],
    series: [
      { type: 'line', data: missingData, name: '缺失率', smooth: true, lineStyle: { color: '#06b6d4' } },
      { type: 'line', data: duplicateData, name: '重复率', smooth: true, lineStyle: { color: '#a78bfa' } },
      { type: 'line', data: invalidData, name: '异常率', smooth: true, lineStyle: { color: '#f59e0b' } }
    ]
  })

  // Error Trend Chart
  if (trendChart.value && !trendChartInstance) trendChartInstance = echarts.init(trendChart.value)
  const errorData = errorTrend.value.filter(t => t.level === 'ERROR').map(t => t.count)
  const warnData = errorTrend.value.filter(t => t.level === 'WARN').map(t => t.count)
  const timeLabels = errorTrend.value.map(t => t.date)
  
  trendChartInstance?.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    legend: { data: ['ERROR', 'WARN'] },
    xAxis: { type: 'category', data: timeLabels },
    yAxis: { type: 'value' },
    series: [
      { type: 'bar', data: errorData, name: 'ERROR', itemStyle: { color: '#ef4444' } },
      { type: 'bar', data: warnData, name: 'WARN', itemStyle: { color: '#f59e0b' } }
    ]
  })

  // Error Source Distribution Chart
  if (sourceChart.value && !sourceChartInstance) sourceChartInstance = echarts.init(sourceChart.value)
  const sourceCount = logs.value.reduce((acc, log) => {
    if (log.source) acc[log.source] = (acc[log.source] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  
  sourceChartInstance?.setOption({
    animation: false,
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: Object.entries(sourceCount).map(([k, v]) => ({ name: k, value: v })),
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
      }
    ]
  })
}

const refreshing = ref(false)
async function refresh() {
  refreshing.value = true
  await new Promise(r => setTimeout(r, 300))
  genMock()
  refreshing.value = false
}

function resize() {
  qualityChartInstance?.resize()
  trendChartInstance?.resize()
  sourceChartInstance?.resize()
}

onMounted(() => { 
  genMock()
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (qualityChartInstance) { qualityChartInstance.dispose(); qualityChartInstance = null }
  if (trendChartInstance) { trendChartInstance.dispose(); trendChartInstance = null }
  if (sourceChartInstance) { sourceChartInstance.dispose(); sourceChartInstance = null }
})
</script>

<template>
  <div class="page">
    <h2>工具箱：数据完整性与日志分析</h2>
    <div class="toolbar">
      <el-button type="primary" :loading="refreshing" @click="refresh">刷新</el-button>
    </div>

    <div class="overview">
      <div class="card">
        <h3>数据完整性概览</h3>
        <div class="metrics">
          <div v-for="m in integrity" :key="m.key" class="metric">
            <div class="label">{{ m.key }}</div>
            <div class="value">{{ m.value.toLocaleString() }}</div>
          </div>
        </div>
        <div class="bars">
          <div class="bar-row">
            <div class="name">缺失率</div>
            <div class="barwrap"><div class="bar miss" :style="{ width: `${missingRate}%` }"></div></div>
            <div class="val">{{ missingRate.toFixed(2) }}%</div>
          </div>
          <div class="bar-row">
            <div class="name">重复率</div>
            <div class="barwrap"><div class="bar dup" :style="{ width: `${duplicateRate}%` }"></div></div>
            <div class="val">{{ duplicateRate.toFixed(2) }}%</div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>错误日志分布</h3>
        <div class="legend">
          <el-tag type="info">INFO: {{ logStats.INFO }}</el-tag>
          <el-tag type="warning">WARN: {{ logStats.WARN }}</el-tag>
          <el-tag type="danger">ERROR: {{ logStats.ERROR }}</el-tag>
        </div>
        <div class="chart">
          <svg viewBox="0 0 400 200">
            <rect x="40" :y="200 - logStats.INFO" width="60" :height="logStats.INFO" fill="#64748b" />
            <rect x="140" :y="200 - logStats.WARN*2" width="60" :height="logStats.WARN*2" fill="#f59e0b" />
            <rect x="240" :y="200 - logStats.ERROR*4" width="60" :height="logStats.ERROR*4" fill="#ef4444" />
            <line x1="0" y1="199.5" x2="400" y2="199.5" stroke="#e5e7eb" />
          </svg>
        </div>
      </div>
    </div>

    <div class="charts">
      <div class="card">
        <h3>数据质量趋势</h3>
        <div ref="qualityChart" class="chart"></div>
      </div>
      
      <div class="card">
        <h3>错误趋势分析</h3>
        <div ref="trendChart" class="chart"></div>
      </div>
      
      <div class="card">
        <h3>错误来源分布</h3>
        <div ref="sourceChart" class="chart"></div>
      </div>
    </div>

    <div class="card full">
      <h3>最近错误日志</h3>
      <el-table :data="logs" size="small" style="width: 100%">
        <el-table-column prop="time" label="时间" width="220" />
        <el-table-column prop="level" label="级别" width="100">
          <template #default="{ row }">
            <el-tag :type="row.level==='ERROR'?'danger':row.level==='WARN'?'warning':'info'">{{ row.level }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="来源" width="150" />
        <el-table-column prop="message" label="消息" />
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.page { padding: 16px; }
.toolbar { margin: 8px 0 12px; }
.overview { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; margin-bottom: 16px; }
.charts { display: grid; grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); gap: 12px; margin-bottom: 16px; }
.card { border: 1px solid #eee; border-radius: 10px; padding: 12px; background: var(--el-bg-color, #fff); }
.full { grid-column: 1 / -1; }
.metrics { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 10px; }
.metric { background: #f8fafc; border: 1px solid #eef2f7; border-radius: 8px; padding: 8px; display: flex; justify-content: space-between; }
.bars { display: flex; flex-direction: column; gap: 8px; }
.bar-row { display: grid; grid-template-columns: 64px 1fr 80px; align-items: center; gap: 8px; }
.barwrap { height: 10px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
.bar { height: 10px; border-radius: 999px; }
.bar.miss { background: #06b6d4; }
.bar.dup { background: #a78bfa; }
.legend { display: flex; gap: 8px; margin-bottom: 8px; }
.chart { width: 100%; height: 220px; }
</style> 