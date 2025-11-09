<template>
  <div class="tool-card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><DataLine /></el-icon>
        <div class="header-text">
          <span class="header-title">年化收益率计算器</span>
          <span class="header-subtitle">计算年化投资收益</span>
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
      <div class="input-group">
        <label>投资年限:</label>
        <el-input-number v-model="years" :step="1" :min="1" />
      </div>
      <div class="result" v-if="result !== null">
        <p>年化收益率: {{ result }}%</p>
      </div>
      <div class="actions">
        <el-button type="primary" @click="handleCalculate">计算</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { DataLine } from '@element-plus/icons-vue'

const initialInvestment = ref(10000)
const finalValue = ref(15000)
const years = ref(5)
const result = ref<number | null>(null)

const emit = defineEmits<{
  'calculate': [params: {
    initialInvestment: number
    finalValue: number
    years: number
  }]
}>()

const handleCalculate = () => {
  emit('calculate', {
    initialInvestment: initialInvestment.value,
    finalValue: finalValue.value,
    years: years.value
  })
}

// 接收计算结果
defineExpose({
  setResult: (res: number | null) => {
    result.value = res
  }
})
</script>

