<script setup lang="ts">
interface ExecutionStat {
  name: string
  fillRate: number
  latency: number
  queue: number
  throughput: number
}

interface Props {
  stats: ExecutionStat[]
  loading: boolean
}

const props = defineProps<Props>()
</script>

<template>
  <el-card shadow="never" class="gpu-execution-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">执行效率</span>
      </div>
    </template>

    <el-table
      :data="stats"
      stripe
      style="width: 100%"
      empty-text="暂无执行指标"
    >
      <el-table-column prop="name" label="节点/集群" min-width="160" show-overflow-tooltip />
      <el-table-column prop="fillRate" label="成交率" width="140" align="center">
        <template #default="{ row }">
          <el-progress :percentage="Math.round(row.fillRate)" :stroke-width="6" status="success" />
        </template>
      </el-table-column>
      <el-table-column prop="latency" label="平均延迟 (ms)" width="160" align="center" />
      <el-table-column prop="queue" label="平均队列" width="140" align="center" />
      <el-table-column prop="throughput" label="吞吐量 (任务/分钟)" width="180" align="center" />
    </el-table>
  </el-card>
</template>

<style scoped>
.gpu-execution-card {
  border-radius: 12px;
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
