<script setup lang="ts">
import type { StreamingPipeline } from '@/modules/streaming/composables/useStreamingService'

interface Props {
  pipelines: StreamingPipeline[]
  loading: boolean
  selectedPipeline: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'select', id: string): void
}>()

function getStatusTagType(status: StreamingPipeline['status']) {
  if (status === 'running') return 'success'
  if (status === 'degraded') return 'warning'
  if (status === 'failed') return 'danger'
  return 'info'
}

function handleSelect(id: string) {
  emit('select', id)
}
</script>

<template>
  <el-card shadow="never" class="pipeline-board" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">流式管道</span>
        <div class="hint">可点击卡片聚焦单一管道</div>
      </div>
    </template>

    <el-empty v-if="!loading && pipelines.length === 0" description="暂无管道" />

    <div v-else class="pipeline-grid">
      <el-card
        v-for="pipeline in pipelines"
        :key="pipeline.id"
        shadow="hover"
        class="pipeline-item"
        :class="{ active: selectedPipeline === pipeline.id }"
        @click="handleSelect(pipeline.id)"
      >
        <div class="pipeline-header">
          <span class="pipeline-name">{{ pipeline.name }}</span>
          <el-tag :type="getStatusTagType(pipeline.status)" size="small">
            {{ pipeline.status === 'running' ? '运行中' : pipeline.status === 'degraded' ? '性能下降' : pipeline.status === 'paused' ? '暂停' : '故障' }}
          </el-tag>
        </div>
        <div class="pipeline-meta">
          <span class="meta">{{ pipeline.window }}</span>
          <span class="meta">算子 {{ pipeline.operators }}</span>
          <span class="meta">Checkpoint {{ pipeline.lastCheckpoint ? new Date(pipeline.lastCheckpoint).toLocaleTimeString('zh-CN') : '--' }}</span>
        </div>
        <div class="pipeline-metrics">
          <div class="metric">
            <span class="label">吞吐</span>
            <span class="value">{{ pipeline.throughput.toLocaleString('zh-CN') }}</span>
            <span class="suffix">消息/秒</span>
            <el-progress :percentage="Math.min(100, Math.round(pipeline.throughput / 800))" :stroke-width="6" />
          </div>
          <div class="metric">
            <span class="label">延迟</span>
            <span class="value">{{ pipeline.latencyMs }}</span>
            <span class="suffix">ms</span>
            <el-progress :percentage="Math.min(100, Math.round(pipeline.latencyMs / 10))" :stroke-width="6" status="warning" />
          </div>
          <div class="metric">
            <span class="label">积压</span>
            <span class="value">{{ pipeline.lagMessages.toLocaleString('zh-CN') }}</span>
            <span class="suffix">条</span>
            <el-progress :percentage="Math.min(100, Math.round(pipeline.lagMessages / 100))" :stroke-width="6" status="danger" />
          </div>
        </div>
      </el-card>
    </div>
  </el-card>
</template>

<style scoped>
.pipeline-board {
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

.hint {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.pipeline-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.pipeline-item {
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.pipeline-item.active {
  border: 1px solid rgba(30, 136, 229, 0.45);
  box-shadow: 0 10px 24px rgba(30, 136, 229, 0.18);
}

.pipeline-item:hover {
  transform: translateY(-2px);
}

.pipeline-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.pipeline-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.pipeline-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-bottom: 12px;
}

.pipeline-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
}

.label {
  color: var(--el-text-color-secondary);
}

.value {
  font-size: 18px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.suffix {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 1024px) {
  .pipeline-metrics {
    grid-template-columns: 1fr;
  }
}
</style>
