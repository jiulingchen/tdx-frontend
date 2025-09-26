<template>
  <div class="quick-actions">
    <div class="actions-title">快捷操作</div>
    <div class="actions-list">
      <el-button 
        v-for="item in quickItems" 
        :key="item.symbol" 
        size="small" 
        @click="() => onQuickSelect(item.symbol, item.market)"
        class="quick-btn"
      >
        {{ item.name }}({{ item.symbol }})
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuickActions } from '@/modules/market/QuickQuerySection/quickActions'

interface QuickItem {
  symbol: string
  market: 'SH' | 'SZ'
  name: string
}

const props = withDefaults(defineProps<{
  quickItems?: QuickItem[]
}>(), {
  quickItems: () => [
    { symbol: '000001', market: 'SZ', name: '平安银行' },
    { symbol: '000002', market: 'SZ', name: '万科A' },
    { symbol: '600036', market: 'SH', name: '招商银行' },
    { symbol: '600519', market: 'SH', name: '贵州茅台' }
  ]
})

const emit = defineEmits<{
  (e: 'quick-select', symbol: string, market: 'SH' | 'SZ'): void
}>()

const { onQuickSelect } = useQuickActions(props, emit)
</script>

<style scoped>
.quick-actions {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.actions-title {
  font-weight: 600;
  color: #606266;
  margin-bottom: 12px;
  font-size: 14px;
}

.actions-list {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.quick-btn {
  border-radius: 20px;
  padding: 8px 16px;
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  color: #606266;
}

.quick-btn:hover {
  background-color: #ecf5ff;
  border-color: #409eff;
  color: #409eff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .actions-list {
    gap: 8px;
  }
  
  .quick-btn {
    padding: 6px 12px;
    font-size: 12px;
  }
  
  .quick-actions {
    margin-top: 16px;
    padding-top: 16px;
  }
}
</style>