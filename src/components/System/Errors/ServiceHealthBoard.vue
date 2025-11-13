<script setup lang="ts">
import type { ServiceHealthItem } from '@/modules/system/composables/useErrorMonitoring'

interface Props {
  services: ServiceHealthItem[]
  loading: boolean
}

defineProps<Props>()

function statusTag(status: ServiceHealthItem['status']) {
  if (status === 'healthy') return { label: '健康', type: 'success' }
  if (status === 'warning') return { label: '警告', type: 'warning' }
  return { label: '严重', type: 'danger' }
}
</script>

<template>
  <el-card shadow="never" class="service-board" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">服务健康</span>
      </div>
    </template>

    <el-empty v-if="!loading && services.length === 0" description="暂无服务信息" />

    <div v-else class="service-grid">
      <el-card
        v-for="service in services"
        :key="service.service"
        shadow="hover"
        class="service-card"
      >
        <div class="service-header">
          <div class="name">{{ service.service }}</div>
          <el-tag :type="statusTag(service.status).type" size="small">
            {{ statusTag(service.status).label }}
          </el-tag>
        </div>
        <div class="metrics">
          <div class="metric">
            <span class="label">错误次数</span>
            <span class="value">{{ service.errorCount }}</span>
          </div>
          <div class="metric">
            <span class="label">延迟</span>
            <span class="value">{{ service.latency }} ms</span>
          </div>
        </div>
        <div class="footer">
          最近错误：{{ new Date(service.lastError).toLocaleTimeString('zh-CN') }}
        </div>
      </el-card>
    </div>
  </el-card>
</template>

<style scoped>
.service-board {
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

.service-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.service-card {
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.service-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.name {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.metrics {
  display: flex;
  gap: 12px;
}

.metric {
  flex: 1;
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

.footer {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
