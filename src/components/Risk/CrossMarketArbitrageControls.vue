<script setup lang="ts">
import { computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'

interface Props {
  strategyType: 'mean_reversion' | 'carry_trade' | 'stat_arb'
  marketUniverse: 'CN_A_H' | 'CN_US' | 'CN_HK' | 'Global_Equity'
  maxPairs: number
  leverage: number
  spreadEntry: number
  spreadExit: number
  loading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:strategyType', val: 'mean_reversion' | 'carry_trade' | 'stat_arb'): void
  (e: 'update:marketUniverse', val: 'CN_A_H' | 'CN_US' | 'CN_HK' | 'Global_Equity'): void
  (e: 'update:maxPairs', val: number): void
  (e: 'update:leverage', val: number): void
  (e: 'update:spreadEntry', val: number): void
  (e: 'update:spreadExit', val: number): void
  (e: 'refresh'): void
  (e: 'reset'): void
}>()

const localStrategy = computed({
  get: () => props.strategyType,
  set: (val: 'mean_reversion' | 'carry_trade' | 'stat_arb') => emit('update:strategyType', val)
})

const localUniverse = computed({
  get: () => props.marketUniverse,
  set: (val: 'CN_A_H' | 'CN_US' | 'CN_HK' | 'Global_Equity') => emit('update:marketUniverse', val)
})

const localMaxPairs = computed({
  get: () => props.maxPairs,
  set: (val: number) => emit('update:maxPairs', val)
})

const localLeverage = computed({
  get: () => props.leverage,
  set: (val: number) => emit('update:leverage', val)
})

const localEntry = computed({
  get: () => props.spreadEntry,
  set: (val: number) => emit('update:spreadEntry', val)
})

const localExit = computed({
  get: () => props.spreadExit,
  set: (val: number) => emit('update:spreadExit', val)
})

function handleRefresh() {
  emit('refresh')
}

function handleReset() {
  emit('reset')
}
</script>

<template>
  <el-card shadow="never" class="arbitrage-controls" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">策略配置</span>
        <div class="header-actions">
          <el-button
            size="small"
            type="primary"
            :icon="Refresh"
            @click="handleRefresh"
          >
            更新数据
          </el-button>
          <el-button size="small" @click="handleReset">重置</el-button>
        </div>
      </div>
    </template>

    <el-form label-position="top" class="controls-form">
      <el-form-item label="策略类型">
        <el-radio-group v-model="localStrategy" class="strategy-radio">
          <el-radio-button label="mean_reversion">均值回归</el-radio-button>
          <el-radio-button label="carry_trade">利差交易</el-radio-button>
          <el-radio-button label="stat_arb">统计套利</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="市场范围">
        <el-select v-model="localUniverse" placeholder="选择市场" style="width: 100%">
          <el-option label="A-H互联" value="CN_A_H" />
          <el-option label="中美跨市场" value="CN_US" />
          <el-option label="中港互联" value="CN_HK" />
          <el-option label="全球股票" value="Global_Equity" />
        </el-select>
      </el-form-item>

      <el-form-item label="配对数量">
        <el-slider
          v-model="localMaxPairs"
          :min="5"
          :max="30"
          :step="1"
          :show-tooltip="true"
        />
        <div class="value-display">{{ localMaxPairs }} 对</div>
      </el-form-item>

      <el-form-item label="杠杆倍数">
        <el-input-number
          v-model="localLeverage"
          :min="0.5"
          :max="3"
          :step="0.1"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="入场/离场阈值 (Z-Score)">
        <div class="thresholds">
          <div class="threshold">
            <span>入场阈值</span>
            <el-input-number
              v-model="localEntry"
              :min="1"
              :max="5"
              :step="0.1"
              size="small"
            />
          </div>
          <div class="threshold">
            <span>离场阈值</span>
            <el-input-number
              v-model="localExit"
              :min="0"
              :max="2"
              :step="0.1"
              size="small"
            />
          </div>
        </div>
      </el-form-item>

      <el-alert
        title="提示"
        type="info"
        :closable="false"
        description="策略参数将影响下方配对筛选与信号生成，修改后可点击“更新数据”查看新结果。"
      />
    </el-form>
  </el-card>
</template>

<style scoped>
.arbitrage-controls {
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

.strategy-radio {
  display: flex;
  width: 100%;
  justify-content: space-between;
}

:deep(.strategy-radio .el-radio-button__inner) {
  flex: 1;
  text-align: center;
}

.value-display {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.thresholds {
  display: flex;
  gap: 12px;
}

.threshold {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

@media (max-width: 768px) {
  .thresholds {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
