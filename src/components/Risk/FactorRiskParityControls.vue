<script setup lang="ts">
import { computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'

interface Props {
  methods: string[]
  method: string
  targetVolatility: number
  leverage: number
  rebalanceFrequency: 'daily' | 'weekly' | 'monthly' | 'quarterly'
  constraints: Array<{ factor_name: string; min_weight?: number; max_weight?: number }> | undefined
  loading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:method', val: string): void
  (e: 'update:targetVolatility', val: number): void
  (e: 'update:leverage', val: number): void
  (e: 'update:rebalanceFrequency', val: 'daily' | 'weekly' | 'monthly' | 'quarterly'): void
  (e: 'update-constraint', index: number, constraint: { factor_name: string; min_weight?: number; max_weight?: number }): void
  (e: 'add-constraint'): void
  (e: 'remove-constraint', index: number): void
  (e: 'refresh'): void
  (e: 'reset'): void
}>()

const localMethod = computed({
  get: () => props.method,
  set: (val: string) => emit('update:method', val)
})

const localTargetVolatility = computed({
  get: () => props.targetVolatility,
  set: (val: number) => emit('update:targetVolatility', val)
})

const localLeverage = computed({
  get: () => props.leverage,
  set: (val: number) => emit('update:leverage', val)
})

const localRebalance = computed({
  get: () => props.rebalanceFrequency,
  set: (val: 'daily' | 'weekly' | 'monthly' | 'quarterly') => emit('update:rebalanceFrequency', val)
})

function handleConstraintChange(index: number, field: 'factor_name' | 'min_weight' | 'max_weight', value: string | number | undefined) {
  const constraint = props.constraints?.[index]
  if (!constraint) return
  emit('update-constraint', index, {
    ...constraint,
    [field]: value,
  })
}

function handleAddConstraint() {
  emit('add-constraint')
}

function handleRemoveConstraint(index: number) {
  emit('remove-constraint', index)
}

function handleRefresh() {
  emit('refresh')
}

function handleReset() {
  emit('reset')
}
</script>

<template>
  <el-card shadow="never" class="risk-parity-controls" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">参数配置</span>
        <div class="header-actions">
          <el-button
            size="small"
            :icon="Refresh"
            type="primary"
            @click="handleRefresh"
          >
            重新计算
          </el-button>
          <el-button size="small" @click="handleReset">重置</el-button>
        </div>
      </div>
    </template>

    <el-form label-width="100px" label-position="top" class="controls-form">
      <el-form-item label="优化方法">
        <el-select v-model="localMethod" placeholder="选择优化方法" filterable style="width: 100%">
          <el-option
            v-for="method in methods"
            :key="method"
            :label="method"
            :value="method"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="目标波动率">
        <el-slider
          v-model="localTargetVolatility"
          :min="0.05"
          :max="0.25"
          :step="0.005"
          :format-tooltip="val => (val * 100).toFixed(1) + '%'"
        />
        <div class="value-display">{{ (localTargetVolatility * 100).toFixed(2) }}%</div>
      </el-form-item>

      <el-form-item label="杠杆倍数">
        <el-input-number
          v-model="localLeverage"
          :min="0.5"
          :max="2.0"
          :step="0.05"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="再平衡频率">
        <el-radio-group v-model="localRebalance" size="small" class="rebalance-radio">
          <el-radio-button label="daily">每日</el-radio-button>
          <el-radio-button label="weekly">每周</el-radio-button>
          <el-radio-button label="monthly">每月</el-radio-button>
          <el-radio-button label="quarterly">每季度</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-divider>权重约束</el-divider>

      <div class="constraint-list">
        <div
          v-for="(constraint, index) in (constraints || [])"
          :key="index"
          class="constraint-item"
        >
          <el-input
            :model-value="constraint.factor_name"
            placeholder="因子名称"
            size="small"
            @input="value => handleConstraintChange(index, 'factor_name', value as string)"
          />
          <el-input-number
            :model-value="constraint.min_weight"
            :min="0"
            :max="0.5"
            :step="0.01"
            size="small"
            placeholder="最小权重"
            @change="value => handleConstraintChange(index, 'min_weight', value ?? undefined)"
          />
          <el-input-number
            :model-value="constraint.max_weight"
            :min="0"
            :max="1"
            :step="0.01"
            size="small"
            placeholder="最大权重"
            @change="value => handleConstraintChange(index, 'max_weight', value ?? undefined)"
          />
          <el-button
            type="danger"
            link
            size="small"
            @click="handleRemoveConstraint(index)"
          >删除</el-button>
        </div>
        <el-button
          plain
          type="primary"
          size="small"
          @click="handleAddConstraint"
        >
          增加约束
        </el-button>
      </div>
    </el-form>
  </el-card>
</template>

<style scoped>
.risk-parity-controls {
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
  gap: 18px;
}

.value-display {
  margin-top: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.rebalance-radio {
  display: flex;
  width: 100%;
  justify-content: space-between;
}

:deep(.rebalance-radio .el-radio-button__inner) {
  flex: 1;
  text-align: center;
}

.constraint-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.constraint-item {
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr auto;
  gap: 8px;
  align-items: center;
}

@media (max-width: 768px) {
  .constraint-item {
    grid-template-columns: 1fr;
  }
}
</style>
