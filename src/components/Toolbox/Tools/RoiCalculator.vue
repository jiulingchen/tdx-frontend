<template>
  <div class="tool-card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-text">
          <span class="header-title">投资回报率 (ROI) 计算器</span>
          <span class="header-subtitle">计算投资回报率</span>
        </div>
      </div>
    </div>
    <div class="tool-content">
      <div class="input-group">
        <label>初始投资:</label>
        <el-input-number v-model="initialInvestment" :step="1000" />
      </div>
      <div class="input-group">
        <label>最终价值:</label>
        <el-input-number v-model="finalValue" :step="1000" />
      </div>
      <div class="result" v-if="result !== null">
        <p>投资回报率: {{ result }}%</p>
      </div>
      <div class="actions">
        <el-button type="primary" @click="handleCalculate">计算</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { TrendCharts } from '@element-plus/icons-vue'

const initialInvestment = ref(10000)
const finalValue = ref(15000)
const result = ref<number | null>(null)

const emit = defineEmits<{
  'calculate': [params: {
    initialInvestment: number
    finalValue: number
  }]
}>()

const handleCalculate = () => {
  emit('calculate', {
    initialInvestment: initialInvestment.value,
    finalValue: finalValue.value
  })
}

// 接收计算结果
defineExpose({
  setResult: (res: number | null) => {
    result.value = res
  }
})
</script>

