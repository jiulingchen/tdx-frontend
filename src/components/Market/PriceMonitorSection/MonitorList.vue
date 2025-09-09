<template>
  <div class="monitor-list">
    <div v-if="monitoredSymbols.length === 0" class="empty-state">
      <el-icon class="empty-icon"><DataLine /></el-icon>
      <p>暂无监控标的</p>
      <el-button type="primary" @click="onAddSymbol">添加第一个监控标的</el-button>
    </div>
    
    <div v-else class="symbols-grid">
      <div 
        v-for="item in monitoredSymbols" 
        :key="item.symbol" 
        class="symbol-item"
      >
        <MonitorItemCard 
          :symbol="item.symbol" 
          :market="item.market" 
          :auto-refresh-interval="autoRefreshInterval"
          @remove="onRemoveSymbol"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { DataLine } from '@element-plus/icons-vue'
import MonitorItemCard from '../MonitorItemCard.vue'

interface MonitoredSymbol {
  symbol: string
  market: 'SH' | 'SZ'
}

const props = withDefaults(defineProps<{
  monitoredSymbols?: MonitoredSymbol[]
  autoRefreshInterval?: number
}>(), {
  monitoredSymbols: () => [],
  autoRefreshInterval: 10000
})

const emit = defineEmits<{
  (e: 'add-symbol'): void
  (e: 'remove-symbol', symbol: string): void
}>()

const onAddSymbol = () => {
  emit('add-symbol')
}

const onRemoveSymbol = (symbol: string) => {
  emit('remove-symbol', symbol)
}
</script>

<style scoped>
.monitor-list {
  margin-top: 20px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #909399;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #c0c4cc;
}

.symbols-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .symbols-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }
}

@media (max-width: 480px) {
  .symbols-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .monitor-list {
    margin-top: 16px;
  }
}
</style>