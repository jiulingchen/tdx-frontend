<script setup lang="ts">
import { ref, onMounted } from 'vue'
import '@/assets/styles/views/GpuMonitor.css'

// 使用动态导入获取 composable，避免直接依赖
const useGpuMonitorResult = ref<any>(null)

// 初始化 composable（通过动态导入，避免直接依赖）
onMounted(async () => {
  const gpuMonitorModule = await import('@/modules/gpu/composables/gpuMonitorComposable').catch(() => null)
  if (gpuMonitorModule?.useGpuMonitor) {
    useGpuMonitorResult.value = gpuMonitorModule.useGpuMonitor()
  }
})

const {
  nodes,
  tasks,
  refreshing,
  loading,
  error,
  overviewChart,
  gpuTrendChart,
  queueChart,
  refresh
  // resize is not used directly in this component, but is used internally in the composable
  // for handling window resize events for charts
} = useGpuMonitorResult.value || {
  nodes: ref([]),
  tasks: ref([]),
  refreshing: ref(false),
  loading: ref(false),
  error: ref(null),
  overviewChart: ref(null),
  gpuTrendChart: ref(null),
  queueChart: ref(null),
  refresh: async () => {}
}
</script>

<template>
  <div class="page">
    <h2>GPU / 分布式监控</h2>
    <div class="toolbar">
      <el-button type="primary" :loading="refreshing" @click="refresh">刷新</el-button>
    </div>

    <!-- 错误信息显示 -->
    <div v-if="error" class="error-message">
      <el-alert :title="error" type="error" show-icon />
    </div>

    <!-- 添加加载指示器 -->
    <div v-if="loading" class="loading">
      <el-skeleton :rows="5" animated />
    </div>
    
    <div v-else class="overview">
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

    <div v-if="!loading" class="cards">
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