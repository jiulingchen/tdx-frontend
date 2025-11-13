<script setup lang="ts">
import { computed } from 'vue'
import { Refresh, View, VideoPause, VideoPlay } from '@element-plus/icons-vue'
import type { DiscoveryPipeline } from '@/modules/factor/composables/useIntelligentDiscovery'

interface Props {
  pipelines: DiscoveryPipeline[]
  loading: boolean
  keyword: string
  statusFilter: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:keyword', val: string): void
  (e: 'update:statusFilter', val: string): void
  (e: 'search'): void
  (e: 'refresh'): void
  (e: 'view', pipeline: DiscoveryPipeline): void
  (e: 'pause', pipeline: DiscoveryPipeline): void
  (e: 'resume', pipeline: DiscoveryPipeline): void
}>()

const localKeyword = computed({
  get: () => props.keyword,
  set: (v: string) => emit('update:keyword', v)
})

const localStatusFilter = computed({
  get: () => props.statusFilter,
  set: (v: string) => emit('update:statusFilter', v)
})

function handleSearch() {
  emit('search')
}

function handleRefresh() {
  emit('refresh')
}

function handleView(pipeline: DiscoveryPipeline) {
  emit('view', pipeline)
}

function handlePause(pipeline: DiscoveryPipeline) {
  emit('pause', pipeline)
}

function handleResume(pipeline: DiscoveryPipeline) {
  emit('resume', pipeline)
}

// 获取状态类型
function getStatusType(status: string): 'success' | 'warning' | 'danger' | 'info' | 'primary' {
  switch (status) {
    case 'completed':
      return 'success'
    case 'running':
      return 'primary'
    case 'paused':
      return 'warning'
    case 'failed':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取状态文本
function getStatusText(status: string): string {
  switch (status) {
    case 'completed':
      return '已完成'
    case 'running':
      return '运行中'
    case 'paused':
      return '已暂停'
    case 'failed':
      return '失败'
    default:
      return status
  }
}

// 获取阶段文本
function getStageText(stage: string): string {
  const stageMap: Record<string, string> = {
    'discovery': '发现中',
    'evaluation': '评估中',
    'validation': '验证中',
    'deployment': '部署中',
    'completed': '已完成',
    'failed': '失败'
  }
  return stageMap[stage] || stage
}

// 格式化日期时间
function formatDateTime(dateStr: string | undefined): string {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    return date.toLocaleString('zh-CN')
  } catch {
    return dateStr
  }
}
</script>

<template>
  <el-card shadow="never" class="discovery-pipeline-list-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">发现流水线</span>
        <div class="header-actions">
          <el-select
            v-model="localStatusFilter"
            placeholder="选择状态"
            clearable
            class="status-select"
            @change="handleSearch"
          >
            <el-option label="全部" value="" />
            <el-option label="运行中" value="running" />
            <el-option label="已完成" value="completed" />
            <el-option label="已暂停" value="paused" />
            <el-option label="失败" value="failed" />
          </el-select>
          <el-input
            v-model="localKeyword"
            placeholder="搜索流水线名称或因子名称"
            clearable
            class="search-input"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button
            type="primary"
            :icon="Refresh"
            size="small"
            @click="handleRefresh"
          >
            刷新
          </el-button>
        </div>
      </div>
    </template>
    <div v-if="pipelines.length > 0" class="pipelines-list">
      <div
        v-for="pipeline in pipelines"
        :key="pipeline.id"
        class="pipeline-item"
        :class="`pipeline-${pipeline.status}`"
      >
        <div class="pipeline-header">
          <div class="pipeline-info">
            <span class="pipeline-name">{{ pipeline.name }}</span>
            <el-tag :type="getStatusType(pipeline.status)" size="small" effect="dark">
              {{ getStatusText(pipeline.status) }}
            </el-tag>
            <el-tag type="info" size="small" effect="plain">
              {{ getStageText(pipeline.current_stage) }}
            </el-tag>
          </div>
          <div class="pipeline-actions">
            <el-button
              type="primary"
              link
              size="small"
              :icon="View"
              @click="handleView(pipeline)"
            >
              查看
            </el-button>
            <el-button
              v-if="pipeline.status === 'running'"
              type="warning"
              link
              size="small"
              :icon="VideoPause"
              @click="handlePause(pipeline)"
            >
              暂停
            </el-button>
            <el-button
              v-if="pipeline.status === 'paused'"
              type="success"
              link
              size="small"
              :icon="VideoPlay"
              @click="handleResume(pipeline)"
            >
              恢复
            </el-button>
          </div>
        </div>
        <div class="pipeline-body">
          <div class="pipeline-progress">
            <el-progress
              :percentage="pipeline.progress"
              :status="pipeline.status === 'failed' ? 'exception' : undefined"
              :stroke-width="8"
            />
          </div>
          <div class="pipeline-details">
            <div class="detail-item">
              <span class="detail-label">发现的因子:</span>
              <span class="detail-value">{{ pipeline.discovered_factors?.length || 0 }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">开始时间:</span>
              <span class="detail-value">{{ formatDateTime(pipeline.start_time) }}</span>
            </div>
            <div v-if="pipeline.end_time" class="detail-item">
              <span class="detail-label">结束时间:</span>
              <span class="detail-value">{{ formatDateTime(pipeline.end_time) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <el-empty v-else description="暂无发现流水线" />
  </el-card>
</template>

<script lang="ts">
import { Search } from '@element-plus/icons-vue'
</script>

<style scoped>
.discovery-pipeline-list-card {
  border-radius: 8px;
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.status-select {
  width: 150px;
}

.search-input {
  width: 300px;
}

.pipelines-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pipeline-item {
  padding: 16px;
  border-radius: 8px;
  border: 1px solid var(--el-border-color-lighter);
  background: var(--el-fill-color-lighter);
  transition: all 0.3s ease;
}

.pipeline-item:hover {
  border-color: var(--el-color-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.pipeline-item.pipeline-running {
  border-left: 4px solid var(--el-color-primary);
}

.pipeline-item.pipeline-completed {
  border-left: 4px solid var(--el-color-success);
}

.pipeline-item.pipeline-failed {
  border-left: 4px solid var(--el-color-danger);
}

.pipeline-item.pipeline-paused {
  border-left: 4px solid var(--el-color-warning);
}

.pipeline-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.pipeline-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pipeline-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.pipeline-actions {
  display: flex;
  gap: 8px;
}

.pipeline-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pipeline-progress {
  margin-bottom: 8px;
}

.pipeline-details {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.detail-label {
  color: var(--el-text-color-secondary);
}

.detail-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
  }

  .status-select,
  .search-input {
    width: 100%;
  }

  .pipeline-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .pipeline-details {
    flex-direction: column;
    gap: 8px;
  }
}
</style>


