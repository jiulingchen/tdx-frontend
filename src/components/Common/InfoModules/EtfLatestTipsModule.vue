<template>
  <el-card class="etf-latest-tips-module-card" :class="cardClass" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><DataLine /></el-icon>
          <span class="header-title">{{ title }}</span>
        </div>
        <div class="header-controls">
          <el-button 
            size="small" 
            type="primary" 
            @click="handleRefresh" 
            :loading="loading"
            v-if="showRefreshButton"
          >
            刷新
          </el-button>
        </div>
      </div>
    </template>

    <div class="module-content">
      <el-tabs 
        v-model="activeTab" 
        type="border-card" 
        class="etf-latest-tips-tabs"
        @tab-change="handleTabChange"
      >
        <slot></slot>
      </el-tabs>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { DataLine } from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  title?: string
  symbol?: string
  market?: 'SH' | 'SZ'
  loading?: boolean
  showRefreshButton?: boolean
  cardClass?: string
}>(), {
  title: 'ETF提示',
  symbol: '',
  market: 'SH',
  loading: false,
  showRefreshButton: true,
  cardClass: ''
})

const emit = defineEmits<{
  (e: 'refresh'): void
  (e: 'tab-change', tabName: string): void
}>()

// 响应式状态
const activeTab = ref('fundInfo')

// 计算属性
const cardClass = computed(() => {
  return [
    props.cardClass,
    'etf-latest-tips-module'
  ]
})

// 事件处理函数
const handleRefresh = () => {
  emit('refresh')
}

const handleTabChange = (tabName: string) => {
  activeTab.value = tabName
  emit('tab-change', tabName)
}
</script>

<style scoped>
.etf-latest-tips-module-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 18px;
  color: #409eff;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.module-content {
  padding: 0;
}

:deep(.el-tabs--border-card) {
  border: none;
  box-shadow: none;
}

:deep(.el-tabs__header) {
  background: #f8f9fa;
  border-radius: 8px 8px 0 0;
  margin: 0;
}

:deep(.el-tabs__nav) {
  border: none;
}

:deep(.el-tabs__item) {
  height: 45px;
  line-height: 45px;
  font-weight: 500;
}

:deep(.el-tab-pane) {
  padding: 20px;
  min-height: 300px;
}
</style>