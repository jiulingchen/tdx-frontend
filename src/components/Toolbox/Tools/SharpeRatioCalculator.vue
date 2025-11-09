<template>
  <div class="tool-card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><ScaleToOriginal /></el-icon>
        <div class="header-text">
          <span class="header-title">夏普比率计算器</span>
          <span class="header-subtitle">计算风险调整后收益</span>
        </div>
      </div>
    </div>
    <div class="tool-content">
      <div class="input-group">
        <label>投资组合收益率 (%):</label>
        <el-input-number v-model="portfolioReturn" :step="0.01" />
      </div>
      <div class="input-group">
        <label>无风险利率 (%):</label>
        <el-input-number v-model="riskFreeRate" :step="0.01" />
      </div>
      <div class="input-group">
        <label>投资组合波动率:</label>
        <el-input-number v-model="portfolioVolatility" :step="0.01" :min="0" />
      </div>
      <div class="result" v-if="result !== null">
        <p>夏普比率: {{ result }}</p>
      </div>
      <div class="actions">
        <el-button type="primary" @click="handleCalculate">计算</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ScaleToOriginal } from '@element-plus/icons-vue'

const portfolioReturn = ref(0.1)
const riskFreeRate = ref(0.03)
const portfolioVolatility = ref(0.15)
const result = ref<number | null>(null)

const emit = defineEmits<{
  'calculate': [params: {
    portfolioReturn: number
    riskFreeRate: number
    portfolioVolatility: number
  }]
}>()

const handleCalculate = () => {
  emit('calculate', {
    portfolioReturn: portfolioReturn.value,
    riskFreeRate: riskFreeRate.value,
    portfolioVolatility: portfolioVolatility.value
  })
}

// 接收计算结果
defineExpose({
  setResult: (res: number | null) => {
    result.value = res
  }
})
</script>

