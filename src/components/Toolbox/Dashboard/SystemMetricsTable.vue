<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><DataLine /></el-icon>
        <div class="header-text">
          <span class="header-title">系统指标列表</span>
          <span class="header-subtitle">系统性能指标详情</span>
        </div>
      </div>
    </div>
    <el-table :data="data" style="width: 100%" size="small" max-height="300">
      <el-table-column prop="name" label="指标名称" width="200"></el-table-column>
      <el-table-column prop="value" label="数值" width="150">
        <template #default="scope">
          {{ scope.row.value.toLocaleString() }}{{ scope.row.unit || '' }}
        </template>
      </el-table-column>
      <el-table-column prop="unit" label="单位" width="100"></el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { DataLine } from '@element-plus/icons-vue'
import type { SystemMetric } from '@/modules/toolbox'

defineProps<{
  data: SystemMetric[]
}>()
</script>

