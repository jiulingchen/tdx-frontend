<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import echarts from '../utils/echarts'

interface Gpu { id: string; name: string; util: number; mem: number; temp: number }
interface Node { id: string; host: string; status: 'online'|'offline'; gpus: Gpu[]; queueLen: number; cpu: number; ram: number }
interface Task { id: string; type: string; status: 'pending'|'running'|'completed'|'failed'; priority: number; duration: number }

const nodes = ref<Node[]>([])
const tasks = ref<Task[]>([])
const overviewChart = ref<HTMLDivElement | null>(null)
const gpuTrendChart = ref<HTMLDivElement | null>(null)
const queueChart = ref<HTMLDivElement | null>(null)
let overviewChartInstance: echarts.EChartsType | null = null
let gpuTrendChartInstance: echarts.EChartsType | null = null
let queueChartInstance: echarts.EChartsType | null = null

function genMock() {
  nodes.value = Array.from({ length: 4 }).map((_, i) => ({
    id: `node-${i+1}`,
    host: `10.0.0.${10+i}`,
    status: Math.random() > 0.1 ? 'online' : 'offline',
    cpu: Math.floor(20 + Math.random()*60),
    ram: Math.floor(30 + Math.random()*50),
    gpus: Array.from({ length: 2 + (i%3) }).map((__, gi) => ({
      id: `${i+1}-${gi+1}`,
      name: `GPU ${gi+1}`,
      util: Math.floor(20 + Math.random()*75),
      mem: Math.floor(10 + Math.random()*80),
      temp: Math.floor(45 + Math.random()*25),
    })),
    queueLen: Math.floor(Math.random()*15),
  }))
  
  tasks.value = Array.from({ length: 25 }).map((_, i) => ({
    id: `task-${i+1}`,
    type: ['factor', 'backtest', 'optimization', 'analysis'][Math.floor(Math.random()*4)],
    status: ['pending', 'running', 'completed', 'failed'][Math.floor(Math.random()*4)] as any,
    priority: Math.floor(Math.random()*5) + 1,
    duration: Math.floor(Math.random()*300) + 30,
  }))
  
  renderCharts()
}

function renderCharts() {
  // Overview Chart - Node Status & GPU Count
  if (overviewChart.value && !overviewChartInstance) overviewChartInstance = echarts.init(overviewChart.value)
  const onlineNodes = nodes.value.filter(n => n.status === 'online').length
  const totalGpus = nodes.value.reduce((s, n) => s + n.gpus.length, 0)
  const avgUtil = nodes.value.reduce((s, n) => s + n.gpus.reduce((ss, g) => ss + g.util, 0), 0) / totalGpus
  
  overviewChartInstance?.setOption({
    animation: false,
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'gauge',
        radius: '80%',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 10,
        axisLine: { lineStyle: { width: 6, color: [[0.3, '#ff6b76'], [0.7, '#e7b800'], [1, '#91cc75']] } },
        pointer: { icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z', length: '12%', width: 20, offsetCenter: [0, '-60%'] },
        axisTick: { length: 12, lineStyle: { color: 'auto', width: 2 } },
        splitLine: { length: 20, lineStyle: { color: 'auto', width: 5 } },
        axisLabel: { distance: 30, color: '#333', fontSize: 12 },
        title: { offsetCenter: [0, '-20%'], fontSize: 20 },
        detail: { offsetCenter: [0, '-40%'], valueAnimation: true, formatter: '{value}%', color: 'auto' },
        data: [{ value: avgUtil, name: 'GPU 平均利用率' }]
      }
    ]
  })

  // GPU Trend Chart
  if (gpuTrendChart.value && !gpuTrendChartInstance) gpuTrendChartInstance = echarts.init(gpuTrendChart.value)
  const timePoints = Array.from({ length: 24 }, (_, i) => `${i}:00`)
  const gpuData = nodes.value.flatMap(n => n.gpus).map(g => g.util)
  const memData = nodes.value.flatMap(n => n.gpus).map(g => g.mem)
  
  gpuTrendChartInstance?.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    legend: { data: ['GPU利用率', '显存使用'] },
    xAxis: { type: 'category', data: timePoints },
    yAxis: { type: 'value', min: 0, max: 100, axisLabel: { formatter: '{value}%' } },
    series: [
      { type: 'line', data: gpuData, name: 'GPU利用率', smooth: true, showSymbol: false, lineStyle: { color: '#10b981' } },
      { type: 'line', data: memData, name: '显存使用', smooth: true, showSymbol: false, lineStyle: { color: '#f59e0b' } }
    ]
  })

  // Queue Chart - Task Status Distribution
  if (queueChart.value && !queueChartInstance) queueChartInstance = echarts.init(queueChart.value)
  const statusCount = tasks.value.reduce((acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc }, {} as Record<string, number>)
  const typeCount = tasks.value.reduce((acc, t) => { acc[t.type] = (acc[t.type] || 0) + 1; return acc }, {} as Record<string, number>)
  
  queueChartInstance?.setOption({
    animation: false,
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: Object.entries(statusCount).map(([k, v]) => ({ name: k, value: v })),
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
  overviewChartInstance?.resize()
  gpuTrendChartInstance?.resize()
  queueChartInstance?.resize()
}

onMounted(() => { 
  genMock()
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (overviewChartInstance) { overviewChartInstance.dispose(); overviewChartInstance = null }
  if (gpuTrendChartInstance) { gpuTrendChartInstance.dispose(); gpuTrendChartInstance = null }
  if (queueChartInstance) { queueChartInstance.dispose(); queueChartInstance = null }
})
</script>

<template>
  <div class="page">
    <h2>GPU / 分布式监控</h2>
    <div class="toolbar">
      <el-button type="primary" :loading="refreshing" @click="refresh">刷新</el-button>
    </div>

    <div class="overview">
      <div class="card">
        <h3>系统概览</h3>
        <div ref="overviewChart" class="chart"></div>
        <div class="stats">
          <div class="stat">
            <div class="k">在线节点</div>
            <div class="v">{{ nodes.filter(n => n.status === 'online').length }}/{{ nodes.length }}</div>
          </div>
          <div class="stat">
            <div class="k">总GPU数</div>
            <div class="v">{{ nodes.reduce((s, n) => s + n.gpus.length, 0) }}</div>
          </div>
          <div class="stat">
            <div class="k">总任务数</div>
            <div class="v">{{ tasks.length }}</div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <h3>GPU 趋势</h3>
        <div ref="gpuTrendChart" class="chart"></div>
      </div>
      
      <div class="card">
        <h3>任务状态分布</h3>
        <div ref="queueChart" class="chart"></div>
      </div>
    </div>

    <div class="cards">
      <div v-for="n in nodes" :key="n.id" class="card">
        <div class="card-head">
          <div class="title">{{ n.id }} · {{ n.host }}</div>
          <el-tag :type="n.status==='online' ? 'success' : 'danger'">{{ n.status }}</el-tag>
        </div>
        
        <div class="node-metrics">
          <div class="metric">
            <span>CPU: {{ n.cpu }}%</span>
            <div class="barwrap"><div class="bar cpu" :style="{ width: `${n.cpu}%` }"></div></div>
          </div>
          <div class="metric">
            <span>RAM: {{ n.ram }}%</span>
            <div class="barwrap"><div class="bar ram" :style="{ width: `${n.ram}%` }"></div></div>
          </div>
        </div>
        
        <div class="gpus">
          <div v-for="g in n.gpus" :key="g.id" class="gpu">
            <div class="row">
              <div class="name">{{ g.name }}</div>
              <div class="kv">Util: <b>{{ g.util }}%</b></div>
              <div class="barwrap"><div class="bar util" :style="{ width: `${g.util}%` }"></div></div>
            </div>
            <div class="row">
              <div></div>
              <div class="kv">Mem: <b>{{ g.mem }}%</b></div>
              <div class="barwrap"><div class="bar mem" :style="{ width: `${g.mem}%` }"></div></div>
            </div>
            <div class="row">
              <div></div>
              <div class="kv">Temp: <b>{{ g.temp }}°C</b></div>
              <div class="barwrap"><div class="bar temp" :style="{ width: `${(g.temp-40)/30*100}%` }"></div></div>
            </div>
          </div>
        </div>
        
        <div class="queue">
          <div class="q-title">任务队列：{{ n.queueLen }}</div>
          <div class="spark">
            <svg viewBox="0 0 200 40">
              <polyline :points="Array.from({length:20}).map((_,i)=>`${i*10},${40 - Math.random()*40}`).join(' ')" fill="none" stroke="#3b82f6" stroke-width="2" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page { padding: 16px; }
.toolbar { margin: 8px 0 12px; }
.overview { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; margin-bottom: 16px; }
.overview .card { text-align: center; }
.overview .chart { height: 200px; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; }
.stat { padding: 8px; background: #f8fafc; border-radius: 6px; }
.stat .k { font-size: 12px; color: #666; }
.stat .v { font-size: 16px; font-weight: 600; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 12px; }
.card { border: 1px solid #eee; border-radius: 10px; padding: 12px; background: var(--el-bg-color, #fff); }
.card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.title { font-weight: 600; }
.node-metrics { display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; }
.metric { display: grid; grid-template-columns: 80px 1fr; align-items: center; gap: 8px; font-size: 12px; }
.gpus { display: flex; flex-direction: column; gap: 8px; }
.gpu .row { display: grid; grid-template-columns: 80px 90px 1fr; align-items: center; gap: 8px; }
.barwrap { height: 8px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
.bar { height: 8px; border-radius: 999px; }
.bar.util { background: #10b981; }
.bar.mem { background: #f59e0b; }
.bar.temp { background: #ef4444; }
.bar.cpu { background: #8b5cf6; }
.bar.ram { background: #06b6d4; }
.queue { margin-top: 8px; }
.q-title { font-size: 12px; color: #666; margin-bottom: 4px; }
.spark { height: 40px; }
</style> 