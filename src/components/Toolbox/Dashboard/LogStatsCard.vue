<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><Warning /></el-icon>
        <div class="header-text">
          <span class="header-title">日志统计</span>
          <span class="header-subtitle">系统日志级别分布</span>
        </div>
      </div>
    </div>
    <div class="log-stats">
      <div class="log-item">
        <el-tag type="success">INFO: {{ logStats.INFO }}</el-tag>
      </div>
      <div class="log-item">
        <el-tag type="warning">WARN: {{ logStats.WARN }}</el-tag>
      </div>
      <div class="log-item">
        <el-tag type="danger">ERROR: {{ logStats.ERROR }}</el-tag>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Warning } from '@element-plus/icons-vue'

defineProps<{
  logStats: {
    INFO: number
    WARN: number
    ERROR: number
  }
}>()
</script>

