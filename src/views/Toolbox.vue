<script setup lang="ts">
import { useToolbox } from '@/modules/toolbox/composables/toolboxComposable'
import '@/assets/styles/views/Toolbox.css'

const {
  integrity,
  missingRate,
  duplicateRate,
  logStats,
  logs,
  refreshing,
  // 移除未使用的error变量
  qualityChart,
  trendChart,
  sourceChart,
  // 移除未使用的renderCharts，因为它是内部自动调用的，不需要在模板中使用
  refresh
  // resize 已在 composables 内部处理，无需在此解构
} = useToolbox()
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