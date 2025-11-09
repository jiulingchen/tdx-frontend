<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><Document /></el-icon>
        <div class="header-text">
          <span class="header-title">最近日志</span>
          <span class="header-subtitle">系统最新日志记录</span>
        </div>
      </div>
    </div>
    <el-table :data="logs" style="width: 100%" size="small" max-height="300">
      <el-table-column prop="time" label="时间" width="180"></el-table-column>
      <el-table-column prop="level" label="级别" width="80">
        <template #default="scope">
          <el-tag :type="scope.row.level === 'ERROR' ? 'danger' : scope.row.level === 'WARN' ? 'warning' : 'success'">
            {{ scope.row.level }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="message" label="消息"></el-table-column>
      <el-table-column prop="source" label="来源" width="120"></el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { Document } from '@element-plus/icons-vue'
import type { LogItem } from '@/modules/toolbox'

defineProps<{
  logs: LogItem[]
}>()
</script>

