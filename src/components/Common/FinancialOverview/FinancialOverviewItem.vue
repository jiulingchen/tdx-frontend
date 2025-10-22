<template>
  <div class="financial-overview-item" :class="itemClass">
    <div class="item-header">
      <div class="item-icon" v-if="icon">
        <el-icon><component :is="icon" /></el-icon>
      </div>
      <div class="item-title">{{ title }}</div>
    </div>
    <div class="item-content">
      <div class="item-value">{{ displayValue }}</div>
      <div class="item-description" v-if="description">{{ description }}</div>
      <div class="item-trend" v-if="trend !== undefined">
        <el-icon 
          v-if="trend > 0" 
          color="#f56c6c"
          class="trend-icon up"
        >
          <Top />
        </el-icon>
        <el-icon 
          v-else-if="trend < 0" 
          color="#409eff"
          class="trend-icon down"
        >
          <Bottom />
        </el-icon>
        <span 
          v-if="trend !== 0" 
          :class="trend > 0 ? 'up' : 'down'"
        >
          {{ formatTrendValue }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Top, Bottom } from '@element-plus/icons-vue'
import '@/assets/styles/components/Common/FinancialOverview/FinancialOverviewItem.css'

interface Props {
  title: string
  value: string | number
  description?: string
  icon?: any
  type?: 'stock' | 'cb' | 'etf'
  trend?: number // 趋势值，正数表示上涨，负数表示下跌
  trendPrecision?: number // 趋势值精度
}

const props = withDefaults(defineProps<Props>(), {
  type: 'stock',
  trendPrecision: 2
})

const itemClass = computed(() => {
  return [`financial-overview-item--${props.type}`]
})

const displayValue = computed(() => {
  if (typeof props.value === 'number') {
    // 如果是数字且有小数部分，保留两位小数
    if (props.value % 1 !== 0) {
      return props.value.toFixed(2)
    }
    return props.value.toString()
  }
  return props.value
})

const formatTrendValue = computed(() => {
  if (props.trend === undefined) return ''
  return `${Math.abs(props.trend).toFixed(props.trendPrecision)}%`
})
</script>

<style scoped>
.financial-overview-item {
  text-align: center;
  padding: 20px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.financial-overview-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.item-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.item-icon {
  font-size: 20px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 8px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.financial-overview-item--cb .item-icon {
  color: #67c23a;
  background: rgba(103, 194, 58, 0.1);
}

.financial-overview-item--etf .item-icon {
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
}

.item-title {
  font-size: 14px;
  color: #606266;
}

.item-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.item-value {
  font-size: 20px;
  font-weight: 700;
  color: #2c3e50;
}

.item-description {
  font-size: 12px;
  color: #909399;
}

.item-trend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 12px;
}

.trend-icon {
  font-size: 14px;
}

.up {
  color: #f56c6c;
  font-weight: 500;
}

.down {
  color: #409eff;
  font-weight: 500;
}
</style>