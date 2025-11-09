<template>
  <div class="tool-card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><Bottom /></el-icon>
        <div class="header-text">
          <span class="header-title">最大回撤计算器</span>
          <span class="header-subtitle">计算投资最大回撤</span>
        </div>
      </div>
    </div>
    <div class="tool-content">
      <div class="input-group">
        <label>资产价值序列 (逗号分隔):</label>
        <el-input 
          :id="inputId"
          v-model="valuesInput"
          placeholder="例如: 100, 120, 110, 130, 125" 
        />
      </div>
      <div class="result" v-if="result">
        <p>最大回撤: {{ result.maxDrawdown }}%</p>
        <p>峰值索引: {{ result.peakIndex }}</p>
        <p>谷值索引: {{ result.troughIndex }}</p>
      </div>
      <div class="actions">
        <el-button type="primary" @click="handleCalculate">计算</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Bottom } from '@element-plus/icons-vue'

const inputId = `maxDrawdownValues-${Math.random().toString(36).substr(2, 9)}`
const valuesInput = ref('')
const result = ref<{
  maxDrawdown: number
  peakIndex: number
  troughIndex: number
} | null>(null)

const emit = defineEmits<{
  'calculate': [values: number[]]
  'reset': []
}>()

const handleCalculate = () => {
  const values = valuesInput.value.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v))
  emit('calculate', values)
}

const handleReset = () => {
  valuesInput.value = ''
  result.value = null
  emit('reset')
}

// 接收计算结果
defineExpose({
  setResult: (res: {
    maxDrawdown: number
    peakIndex: number
    troughIndex: number
  } | null) => {
    result.value = res
  }
})
</script>

