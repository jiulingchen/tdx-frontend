<template>
  <div class="tool-card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><Coin /></el-icon>
        <div class="header-text">
          <span class="header-title">复利计算器</span>
          <span class="header-subtitle">计算复利投资收益</span>
        </div>
      </div>
    </div>
    <div class="tool-content">
      <div class="input-group">
        <label>本金:</label>
        <el-input-number v-model="principal" :step="1000" />
      </div>
      <div class="input-group">
        <label>年利率 (%):</label>
        <el-input-number v-model="rate" :step="0.01" :min="0" :max="1" />
      </div>
      <div class="input-group">
        <label>投资年限:</label>
        <el-input-number v-model="time" :step="1" :min="1" />
      </div>
      <div class="input-group">
        <label>复利频率:</label>
        <el-select v-model="compoundFrequency">
          <el-option :value="1" label="年复利" />
          <el-option :value="2" label="半年复利" />
          <el-option :value="4" label="季度复利" />
          <el-option :value="12" label="月复利" />
        </el-select>
      </div>
      <div class="result" v-if="result">
        <p>未来价值: ¥{{ result.futureValue.toLocaleString() }}</p>
        <p>利息收益: ¥{{ result.interestEarned.toLocaleString() }}</p>
      </div>
      <div class="actions">
        <el-button type="primary" @click="handleCalculate">计算</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Coin } from '@element-plus/icons-vue'

const principal = ref(100000)
const rate = ref(0.05)
const time = ref(10)
const compoundFrequency = ref(12)
const result = ref<{ futureValue: number; interestEarned: number } | null>(null)

const emit = defineEmits<{
  'calculate': [params: {
    principal: number
    rate: number
    time: number
    compoundFrequency: number
  }]
}>()

const handleCalculate = () => {
  emit('calculate', {
    principal: principal.value,
    rate: rate.value,
    time: time.value,
    compoundFrequency: compoundFrequency.value
  })
}

// 接收计算结果
defineExpose({
  setResult: (res: { futureValue: number; interestEarned: number }) => {
    result.value = res
  }
})
</script>

