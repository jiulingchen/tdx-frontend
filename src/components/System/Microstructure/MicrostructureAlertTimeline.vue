<script setup lang="ts">
import type { MicrostructureAlert } from '@/modules/system/composables/useMicrostructureAnalysis'

interface Props {
  alerts: MicrostructureAlert[]
  loading: boolean
}

defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="alert-timeline" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">实时洞察</span>
      </div>
    </template>

    <el-timeline v-if="!loading && alerts.length" class="timeline">
      <el-timeline-item
        v-for="alert in alerts"
        :key="alert.id"
        :timestamp="new Date(alert.timestamp).toLocaleString('zh-CN')"
        :type="alert.severity === 'danger' ? 'danger' : alert.severity === 'warning' ? 'warning' : 'primary'"
      >
        <div class="alert-item">
          <div class="header">
            <span class="symbol">{{ alert.symbol }}</span>
            <el-tag :type="alert.severity" size="small">
              {{ alert.severity === 'danger' ? '风险' : alert.severity === 'warning' ? '提示' : '资讯' }}
            </el-tag>
          </div>
          <div class="message">{{ alert.message }}</div>
        </div>
      </el-timeline-item>
    </el-timeline>

    <el-empty v-else-if="!loading" description="暂无洞察" />
  </el-card>
</template>

<style scoped>
.alert-timeline {
  border-radius: 12px;
  height: 100%;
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

.timeline {
  max-height: 360px;
  overflow-y: auto;
  padding-right: 6px;
}

.alert-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.message {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.symbol {
  font-size: 14px;
}
</style>
