<template>
  <el-card 
    class="financial-overview" 
    :class="cardClass"
    shadow="hover"
  >
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon" :class="iconClass">
            <component :is="icon || defaultIcon" />
          </el-icon>
          <span class="header-title">{{ title }}</span>
        </div>
        <div class="header-actions">
          <slot name="actions">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleRefresh"
            >
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </slot>
        </div>
      </div>
    </template>

    <div class="overview-content">
      <slot></slot>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DataBoard, Coin, Tickets, Refresh } from '@element-plus/icons-vue'

interface Props {
  title?: string
  type?: 'stock' | 'cb' | 'etf'
  icon?: any
}

const props = withDefaults(defineProps<Props>(), {
  title: '市场概览',
  type: 'stock'
})

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

// 默认图标
const defaultIcon = computed(() => {
  switch (props.type) {
    case 'cb':
      return Coin
    case 'etf':
      return Tickets
    default:
      return DataBoard
  }
})

// 图标类名
const iconClass = computed(() => {
  return {
    'stock': props.type === 'stock',
    'cb': props.type === 'cb',
    'etf': props.type === 'etf'
  }
})

// 卡片类名
const cardClass = computed(() => {
  return [`financial-overview--${props.type}`]
})

const handleRefresh = () => {
  emit('refresh')
}
</script>

<style scoped>
@import '@/assets/styles/components/Common/FinancialOverview/FinancialOverview.css';
</style>