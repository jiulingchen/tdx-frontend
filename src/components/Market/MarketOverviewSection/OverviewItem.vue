<template>
  <div class="overview-item" :class="itemClass">
    <div class="item-icon">
      <el-icon><component :is="icon" /></el-icon>
    </div>
    <div class="item-content">
      <div class="item-title">{{ title }}</div>
      <div class="item-value">{{ value }}</div>
      <div class="item-desc">{{ description }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { 
  TrendCharts, 
  DataAnalysis, 
  Money 
} from '@element-plus/icons-vue'

const props = defineProps<{
  type: 'sz' | 'sh' | 'volume' | 'amount'
  title: string
  value: string | number
  description: string
}>()

const icon = computed(() => {
  switch (props.type) {
    case 'sz':
    case 'sh':
      return TrendCharts
    case 'volume':
      return DataAnalysis
    case 'amount':
      return Money
    default:
      return TrendCharts
  }
})

const itemClass = computed(() => {
  return `${props.type}-item`
})
</script>

<style scoped>
.overview-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 28px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 18px;
  border: 1px solid rgba(228, 231, 237, 0.8);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.overview-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 6px;
  height: 100%;
  background: var(--item-color);
  border-radius: 18px 0 0 18px;
}

.overview-item:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
}

.sz-item {
  --item-color: #67c23a;
}

.sh-item {
  --item-color: #e6a23c;
}

.volume-item {
  --item-color: #409eff;
}

.amount-item {
  --item-color: #f56c6c;
}

.item-icon {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: var(--item-color);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 26px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.item-icon:hover {
  transform: scale(1.1);
}

.item-content {
  flex: 1;
}

.item-title {
  font-size: 15px;
  color: #909399;
  margin-bottom: 8px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

.item-value {
  font-size: 32px;
  font-weight: 800;
  color: #2c3e50;
  margin-bottom: 6px;
  letter-spacing: -0.5px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.item-desc {
  font-size: 13px;
  color: #c0c4cc;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .overview-item {
    padding: 24px;
  }
  
  .item-icon {
    width: 54px;
    height: 54px;
    font-size: 24px;
  }
  
  .item-value {
    font-size: 28px;
  }
  
  .item-title {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .overview-item {
    padding: 20px;
    gap: 16px;
  }
  
  .item-icon {
    width: 48px;
    height: 48px;
    font-size: 22px;
  }
  
  .item-value {
    font-size: 24px;
  }
  
  .item-title {
    font-size: 13px;
  }
  
  .item-desc {
    font-size: 12px;
  }
}
</style>