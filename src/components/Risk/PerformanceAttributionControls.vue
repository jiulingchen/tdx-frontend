<script setup lang="ts">
import { computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'

interface BenchmarkOption {
  label: string
  value: string
}

interface GroupingOption {
  label: string
  value: 'factor' | 'sector' | 'style'
}

interface Props {
  benchmarkOptions: BenchmarkOption[]
  groupingOptions: GroupingOption[]
  benchmark: string
  grouping: 'factor' | 'sector' | 'style'
  dateRange: [string, string] | []
  loading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:benchmark', val: string): void
  (e: 'update:grouping', val: 'factor' | 'sector' | 'style'): void
  (e: 'update:dateRange', val: [string, string] | []): void
  (e: 'refresh'): void
  (e: 'reset'): void
}>()

const localBenchmark = computed({
  get: () => props.benchmark,
  set: (val: string) => emit('update:benchmark', val)
})

const localGrouping = computed({
  get: () => props.grouping,
  set: (val: 'factor' | 'sector' | 'style') => emit('update:grouping', val)
})

const localDateRange = computed({
  get: () => props.dateRange,
  set: (val: [string, string] | []) => emit('update:dateRange', val)
})

function handleRefresh() {
  emit('refresh')
}

function handleReset() {
  emit('reset')
}
</script>

<template>
  <el-card shadow="never" class="pa-controls-card" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">分析配置</span>
        <div class="header-actions">
          <el-button
            type="primary"
            :icon="Refresh"
            size="small"
            @click="handleRefresh"
          >
            更新数据
          </el-button>
          <el-button
            size="small"
            @click="handleReset"
          >
            重置
          </el-button>
        </div>
      </div>
    </template>

    <el-form label-width="100px" label-position="top" class="controls-form">
      <el-form-item label="时间区间">
        <el-date-picker
          v-model="localDateRange"
          type="daterange"
          unlink-panels
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 100%"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          :shortcuts="[
            { text: '近1个月', value: () => { const end = new Date(); const start = new Date(); start.setMonth(start.getMonth() - 1); return [start, end]; } },
            { text: '近3个月', value: () => { const end = new Date(); const start = new Date(); start.setMonth(start.getMonth() - 3); return [start, end]; } },
            { text: '近6个月', value: () => { const end = new Date(); const start = new Date(); start.setMonth(start.getMonth() - 6); return [start, end]; } }
          ]"
        />
      </el-form-item>

      <el-form-item label="基准选择">
        <el-select v-model="localBenchmark" placeholder="请选择基准" style="width: 100%">
          <el-option
            v-for="option in benchmarkOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="归因维度">
        <el-radio-group v-model="localGrouping" size="small" class="grouping-radio">
          <el-radio-button
            v-for="option in groupingOptions"
            :key="option.value"
            :label="option.value"
          >
            {{ option.label }}
          </el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-alert
        title="提示"
        type="info"
        show-icon
        :closable="false"
        description="归因维度将影响下方表格的展示内容，建议结合时间区间选择进行分析。"
      />
    </el-form>
  </el-card>
</template>

<style scoped>
.pa-controls-card {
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

.header-actions {
  display: flex;
  gap: 8px;
}

.controls-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.grouping-radio {
  width: 100%;
  display: flex;
  justify-content: space-between;
}

:deep(.grouping-radio .el-radio-button__inner) {
  flex: 1;
  text-align: center;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  color: var(--el-text-color-primary);
}
</style>
