<script setup lang="ts">
interface Summary {
  totalNodes: number
  onlineNodes: number
  totalGpus: number
  avgUtil: number
  avgMem: number
  taskCount: number
  totalQueue: number
}

interface Props {
  summary: Summary | null
  lastUpdated?: string
  error?: string | null
}

const props = defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="gpu-summary">
    <template #header>
      <div class="card-header">
        <span class="card-title">集群概览</span>
        <span v-if="lastUpdated" class="updated-time">最新数据：{{ new Date(lastUpdated).toLocaleString('zh-CN') }}</span>
      </div>
    </template>

    <div v-if="error" class="error-box">
      <el-alert :title="error" type="error" show-icon />
    </div>

    <el-skeleton v-else :rows="3" animated :loading="!summary">
      <template #default>
        <div class="metrics-grid">
          <div class="metric">
            <div class="label">节点总数</div>
            <div class="value">{{ summary?.totalNodes ?? 0 }}</div>
            <div class="sub">在线 {{ summary?.onlineNodes ?? 0 }}</div>
          </div>
          <div class="metric">
            <div class="label">GPU 数量</div>
            <div class="value">{{ summary?.totalGpus ?? 0 }}</div>
            <div class="sub">平均利用率 {{ ((summary?.avgUtil ?? 0)).toFixed(1) }}%</div>
          </div>
          <div class="metric">
            <div class="label">显存使用</div>
            <div class="value">{{ ((summary?.avgMem ?? 0)).toFixed(1) }}%</div>
            <el-progress :percentage="Math.round(summary?.avgMem ?? 0)" :stroke-width="6" />
          </div>
          <div class="metric">
            <div class="label">任务队列</div>
            <div class="value">{{ summary?.totalQueue ?? 0 }}</div>
            <div class="sub">活跃任务 {{ summary?.taskCount ?? 0 }}</div>
          </div>
        </div>
      </template>
    </el-skeleton>
  </el-card>
</template>

<style scoped>
.gpu-summary {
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

.updated-time {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}

.metric {
  padding: 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.value {
  font-size: 22px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.sub {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.error-box {
  margin-bottom: 12px;
}
</style>
