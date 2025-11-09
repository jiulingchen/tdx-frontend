<template>
  <div class="tool-card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><Warning /></el-icon>
        <div class="header-text">
          <span class="header-title">风险价值 (VaR) 计算器</span>
          <span class="header-subtitle">计算投资风险价值</span>
        </div>
      </div>
    </div>
    <div class="tool-content">
      <div class="input-group">
        <label>投资组合价值:</label>
        <el-input-number v-model="portfolioValue" :step="1000" />
      </div>
      <div class="input-group">
        <label>置信水平 (%):</label>
        <el-input-number v-model="confidenceLevel" :step="1" :min="90" :max="99" />
      </div>
      <div class="input-group">
        <label>波动率:</label>
        <el-input-number v-model="volatility" :step="0.01" :min="0" :max="1" />
      </div>
      <div class="input-group">
        <label>时间范围 (天):</label>
        <el-input-number v-model="timeHorizon" :step="1" :min="1" />
      </div>
      <div class="result" v-if="result !== null">
        <p>风险价值: ¥{{ result.toLocaleString() }}</p>
      </div>
      <div class="actions">
        <el-button type="primary" @click="handleCalculate">计算</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Warning } from '@element-plus/icons-vue'

const portfolioValue = ref(100000)
const confidenceLevel = ref(95)
const volatility = ref(0.2)
const timeHorizon = ref(1)
const result = ref<number | null>(null)

const emit = defineEmits<{
  'calculate': [params: {
    portfolioValue: number
    confidenceLevel: number
    volatility: number
    timeHorizon: number
  }]
}>()

const handleCalculate = () => {
  emit('calculate', {
    portfolioValue: portfolioValue.value,
    confidenceLevel: confidenceLevel.value,
    volatility: volatility.value,
    timeHorizon: timeHorizon.value
  })
}

// 接收计算结果
defineExpose({
  setResult: (res: number | null) => {
    result.value = res
  }
})
</script>

