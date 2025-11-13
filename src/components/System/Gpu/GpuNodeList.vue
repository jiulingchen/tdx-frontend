<script setup lang="ts">
import type { GpuNode } from '@/modules/gpu/gpuMonitorApiService'

interface Props {
  nodes: GpuNode[]
  loading: boolean
}

const props = defineProps<Props>()

function formatPercent(value: number) {
  return `${value.toFixed(0)}%`
}
</script>

<template>
  <el-card shadow="never" class="gpu-node-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">GPU 节点</span>
      </div>
    </template>

    <el-empty v-if="!loading && nodes.length === 0" description="暂无节点数据" />

    <div v-else class="nodes-grid">
      <el-card
        v-for="node in nodes"
        :key="node.id"
        shadow="hover"
        class="node-item"
      >
        <div class="node-header">
          <div class="title">{{ node.id }}</div>
          <el-tag :type="node.status === 'online' ? 'success' : 'danger'" size="small">
            {{ node.status === 'online' ? '在线' : '离线' }}
          </el-tag>
        </div>
        <div class="node-sub">{{ node.host }}</div>

        <div class="node-metrics">
          <div class="metric">
            <span>CPU</span>
            <el-progress :percentage="Math.round(node.cpu)" :stroke-width="6" />
          </div>
          <div class="metric">
            <span>RAM</span>
            <el-progress :percentage="Math.round(node.ram)" :stroke-width="6" status="success" />
          </div>
          <div class="metric">
            <span>队列</span>
            <div class="queue">{{ node.queueLen }}</div>
          </div>
        </div>

        <el-divider>GPU 设备</el-divider>
        <div class="gpu-list">
          <div v-for="gpu in node.gpus" :key="gpu.id" class="gpu-item">
            <div class="gpu-head">
              <span class="gpu-name">{{ gpu.name }}</span>
              <span class="gpu-util">{{ formatPercent(gpu.util) }}</span>
            </div>
            <el-progress :percentage="Math.round(gpu.util)" :stroke-width="6" />
            <div class="gpu-row">
              <span>显存</span>
              <span>{{ formatPercent(gpu.mem) }}</span>
            </div>
            <el-progress :percentage="Math.round(gpu.mem)" :stroke-width="6" status="success" />
            <div class="gpu-row">
              <span>温度</span>
              <span>{{ gpu.temp }}°C</span>
            </div>
            <el-progress
              :percentage="Math.min(Math.max(((gpu.temp - 30) / 60) * 100, 0), 100)"
              :stroke-width="6"
              status="warning"
            />
          </div>
        </div>
      </el-card>
    </div>
  </el-card>
</template>

<style scoped>
.gpu-node-card {
  border-radius: 12px;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.nodes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}

.node-item {
  border-radius: 12px;
}

.node-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.node-sub {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-bottom: 12px;
}

.node-metrics {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.metric {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
}

.queue {
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.gpu-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gpu-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
}

.gpu-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
}

.gpu-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}

.gpu-util {
  color: var(--el-text-color-secondary);
}
</style>
