<script setup lang="ts">
import type { StreamingTopic } from '@/modules/streaming/composables/useStreamingService'

interface Props {
  topics: StreamingTopic[]
  loading: boolean
}

defineProps<Props>()

function formatRate(value: number) {
  return value.toLocaleString('zh-CN') + ' 条/秒'
}
</script>

<template>
  <el-card shadow="never" class="topic-table" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">主题吞吐</span>
      </div>
    </template>

    <el-table :data="topics" stripe style="width: 100%" empty-text="暂无主题">
      <el-table-column prop="name" label="主题名称" min-width="220" show-overflow-tooltip />
      <el-table-column prop="partitions" label="分区" width="100" align="center" />
      <el-table-column prop="messagesPerSecond" label="消息速率" width="160" align="center">
        <template #default="{ row }">
          {{ formatRate(row.messagesPerSecond) }}
        </template>
      </el-table-column>
      <el-table-column prop="consumers" label="消费者" width="120" align="center" />
      <el-table-column prop="lag" label="积压" width="140" align="center">
        <template #default="{ row }">
          <el-tag :type="row.lag > 2000 ? 'danger' : row.lag > 800 ? 'warning' : 'success'" size="small">
            {{ row.lag.toLocaleString('zh-CN') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="retentionHours" label="保留时长 (小时)" width="160" align="center" />
    </el-table>
  </el-card>
</template>

<style scoped>
.topic-table {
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
</style>
