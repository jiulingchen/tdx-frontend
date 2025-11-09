<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-text">
          <span class="header-title">数据质量详情</span>
          <span class="header-subtitle">数据质量趋势详情</span>
        </div>
      </div>
    </div>
    <el-table :data="data" style="width: 100%" size="small" max-height="300">
      <el-table-column prop="date" label="日期" width="150"></el-table-column>
      <el-table-column prop="total" label="总数据量" width="120">
        <template #default="scope">
          {{ scope.row.total.toLocaleString() }}
        </template>
      </el-table-column>
      <el-table-column prop="missing" label="缺失数" width="120">
        <template #default="scope">
          <span style="color: #06b6d4">{{ scope.row.missing.toLocaleString() }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="duplicate" label="重复数" width="120">
        <template #default="scope">
          <span style="color: #a78bfa">{{ scope.row.duplicate.toLocaleString() }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="invalid" label="异常数" width="120">
        <template #default="scope">
          <span style="color: #f59e0b">{{ scope.row.invalid.toLocaleString() }}</span>
        </template>
      </el-table-column>
      <el-table-column label="缺失率" width="100">
        <template #default="scope">
          {{ scope.row.total > 0 ? ((scope.row.missing / scope.row.total) * 100).toFixed(2) : '0.00' }}%
        </template>
      </el-table-column>
      <el-table-column label="重复率" width="100">
        <template #default="scope">
          {{ scope.row.total > 0 ? ((scope.row.duplicate / scope.row.total) * 100).toFixed(2) : '0.00' }}%
        </template>
      </el-table-column>
      <el-table-column label="异常率" width="100">
        <template #default="scope">
          {{ scope.row.total > 0 ? ((scope.row.invalid / scope.row.total) * 100).toFixed(2) : '0.00' }}%
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { TrendCharts } from '@element-plus/icons-vue'
import type { DataQuality } from '@/modules/toolbox'

defineProps<{
  data: DataQuality[]
}>()
</script>

