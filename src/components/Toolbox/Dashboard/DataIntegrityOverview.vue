<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><DataAnalysis /></el-icon>
        <div class="header-text">
          <span class="header-title">数据完整性概览</span>
          <span class="header-subtitle">系统数据质量指标</span>
        </div>
      </div>
    </div>
    <div class="metrics">
      <div v-for="m in integrity" :key="m.key" class="metric">
        <div class="label">{{ m.key }}</div>
        <div class="value">{{ m.value.toLocaleString() }}</div>
      </div>
    </div>
    <div class="rates">
      <div class="rate-item">
        <span class="label">数据缺失率:</span>
        <span class="value">{{ missingRate.toFixed(2) }}%</span>
      </div>
      <div class="rate-item">
        <span class="label">数据重复率:</span>
        <span class="value">{{ duplicateRate.toFixed(2) }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { DataAnalysis } from '@element-plus/icons-vue'
import type { IntegrityMetric } from '@/modules/toolbox'

defineProps<{
  integrity: IntegrityMetric[]
  missingRate: number
  duplicateRate: number
}>()
</script>

