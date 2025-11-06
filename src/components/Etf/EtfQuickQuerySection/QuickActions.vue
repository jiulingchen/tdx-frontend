<template>
  <div class="quick-actions">
    <div class="section-title">快捷操作</div>
    <div class="actions-grid">
      <el-button 
        v-for="item in quickItems" 
        :key="item.symbol"
        size="small"
        type="primary"
        plain
        @click="handleQuickSelect(item)"
        class="quick-action-button"
      >
        {{ item.name }}({{ item.symbol }})
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
// 定义ETF快捷查询项
const quickItems = [
  { symbol: '510050', name: '上证50ETF', market: 'SH' },
  { symbol: '510300', name: '沪深300ETF', market: 'SH' },
  { symbol: '159919', name: '沪深300ETF', market: 'SZ' },
  { symbol: '512000', name: '证券公司ETF', market: 'SH' }
]

const emit = defineEmits<{
  (e: 'quickSelect', item: { symbol: string; name: string; market: string }): void
}>()

const handleQuickSelect = (item: { symbol: string; name: string; market: string }) => {
  emit('quickSelect', item)
}
</script>

<style scoped>
.quick-actions {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 12px;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 8px;
}

.quick-action-button {
  font-size: 12px;
  padding: 8px 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .actions-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 6px;
  }
  
  .quick-action-button {
    font-size: 12px;
    padding: 6px 10px;
  }
}
</style>