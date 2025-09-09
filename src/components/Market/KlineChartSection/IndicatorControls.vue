<template>
  <div class="indicator-controls">
    <div class="legend-inline">
      <div class="legend-badges">
        <span 
          v-for="indicator in indicators" 
          :key="indicator.key"
          :class="['l-badge', indicator.key]"
          @click="toggleIndicator(indicator.key)"
        >
          {{ indicator.label }}
        </span>
      </div>
      <div class="indicator-controls">
        <span>主图MA线</span>
        <el-switch
          v-model="showMainMA"
          @change="onMainMAChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Indicator {
  key: string
  label: string
  enabled: boolean
}

const props = defineProps<{
  indicators?: Indicator[]
  showMainMA?: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle-indicator', key: string): void
  (e: 'update:showMainMA', value: boolean): void
}>()

const showMainMA = ref(props.showMainMA || false)

const defaultIndicators: Indicator[] = [
  { key: 'ma5', label: 'MA5', enabled: true },
  { key: 'ma10', label: 'MA10', enabled: true },
  { key: 'ma20', label: 'MA20', enabled: true },
  { key: 'ma60', label: 'MA60', enabled: true },
  { key: 'ema20', label: 'EMA20', enabled: false },
  { key: 'boll', label: 'BOLL', enabled: false },
  { key: 'macd', label: 'MACD', enabled: false },
  { key: 'rsi', label: 'RSI', enabled: false }
]

const indicators = props.indicators || defaultIndicators

const toggleIndicator = (key: string) => {
  emit('toggle-indicator', key)
}

const onMainMAChange = (value: boolean) => {
  emit('update:showMainMA', value)
}
</script>

<style scoped>
.legend-inline {
  display: flex; 
  gap: 16px; 
  align-items: center; 
  flex-wrap: wrap;
  padding: 16px 20px;
  background: rgba(245, 247, 250, 0.85);
  border-radius: 12px;
  margin-bottom: 20px;
  border: 1px solid rgba(228, 231, 237, 0.6);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.legend-badges { 
  display: flex; 
  gap: 8px; 
  flex-wrap: wrap; 
}

.l-badge { 
  font-size: 12px; 
  padding: 4px 10px; 
  border-radius: 16px; 
  background: rgba(255, 255, 255, 0.9);
  color: #606266; 
  border: 1px solid rgba(228, 231, 237, 0.8); 
  font-weight: 600;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.l-badge::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transform: translateX(-100%);
  transition: transform 0.6s;
}

.l-badge:hover::before {
  transform: translateX(100%);
}

.l-badge:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.l-badge.ma5 { 
  border-color: #409eff; 
  color: #409eff; 
  background: rgba(64, 158, 255, 0.1);
}

.l-badge.ma10 { 
  border-color: #67c23a; 
  color: #67c23a; 
  background: rgba(103, 194, 58, 0.1);
}

.l-badge.ma20 { 
  border-color: #e6a23c; 
  color: #e6a23c; 
  background: rgba(230, 162, 60, 0.1);
}

.l-badge.ma60 { 
  border-color: #f56c6c; 
  color: #f56c6c; 
  background: rgba(245, 108, 108, 0.1);
}

.l-badge.ema20 { 
  border-color: #909399; 
  color: #909399; 
  background: rgba(144, 147, 153, 0.1);
}

.l-badge.boll { 
  border-color: #8e71c7; 
  color: #8e71c7; 
  background: rgba(142, 113, 199, 0.1);
}

.l-badge.macd { 
  border-color: #f56c6c; 
  color: #f56c6c; 
  background: rgba(245, 108, 108, 0.1);
}

.l-badge.rsi { 
  border-color: #73c0de; 
  color: #73c0de; 
  background: rgba(115, 192, 222, 0.1);
}

.indicator-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.indicator-controls :deep(.el-switch__label) {
  font-weight: 600;
  color: #606266;
}

.indicator-controls :deep(.el-switch.is-checked .el-switch__core) {
  border-color: #409eff;
  background-color: #409eff;
}

/* 响应式设计 */
@media (max-width: 576px) {
  .legend-inline {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .legend-badges {
    width: 100%;
    justify-content: center;
  }
}
</style>