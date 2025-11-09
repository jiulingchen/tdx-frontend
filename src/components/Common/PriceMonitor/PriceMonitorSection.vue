<template>
  <el-card class="price-monitor" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Monitor /></el-icon>
          <span class="header-title">价格监控</span>
        </div>
        <div class="header-actions">
          <AddSymbolButton @click="addSymbol" />
          <RefreshAllButton :loading="refreshing" @click="refreshAll" />
        </div>
      </div>
    </template>

    <!-- 添加监控表单 -->
    <PriceMonitorDialog
      v-model:visible="showAddForm"
      v-model:symbol="newSymbol"
      v-model:market="newMarket"
      :is-cb-mode="isCbMode"
      :is-etf-mode="isEtfMode"
      @confirm="addSymbolToList"
      @cancel="cancelAdd"
    />

    <!-- 监控列表 -->
    <div class="monitor-list">
      <div v-if="monitoredSymbols.length === 0" class="empty-state">
        <el-icon class="empty-icon"><DataLine /></el-icon>
        <p>暂无监控标的</p>
        <el-button type="primary" @click="addSymbol">添加第一个监控标的</el-button>
      </div>

      <div v-else class="symbols-grid">
        <div
          v-for="item in monitoredSymbols"
          :key="`${item.symbol}:${item.market}`"
          class="symbol-item"
        >
          <MonitorItemCard
            :symbol="item.symbol"
            :market="item.market"
            :auto-refresh-interval="autoRefreshInterval"
            :is-cb-mode="isCbMode"
            :is-etf-mode="isEtfMode"
            @remove="removeSymbol"
          />
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { usePriceMonitor } from './index'
import { Monitor, DataLine } from '@element-plus/icons-vue'
import AddSymbolButton from './AddSymbolButton.vue'
import RefreshAllButton from './RefreshAllButton.vue'
import PriceMonitorDialog from './PriceMonitorDialog.vue'
import MonitorItemCard from './MonitorItemCard.vue'

interface Props {
  autoRefreshInterval?: number
  isCbMode?: boolean // 添加可转债模式标志
  isEtfMode?: boolean // 新增ETF模式
}

const props = withDefaults(defineProps<Props>(), {
  autoRefreshInterval: 30000, // 增加到30秒，避免过于频繁的请求
  isCbMode: false, // 默认为股票模式
  isEtfMode: false
})

// 使用组合式函数
const {
  // 响应式状态
  showAddForm,
  newSymbol,
  newMarket,
  refreshing,
  monitoredSymbols,

  // 方法
  addSymbol,
  addSymbolToList,
  cancelAdd,
  removeSymbol,
  refreshAll
} = usePriceMonitor({
  autoRefreshInterval: props.autoRefreshInterval,
  isCbMode: props.isCbMode,
  isEtfMode: props.isEtfMode // 传递ETF模式
})
</script>

<style scoped>
.price-monitor {
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  position: relative;
  overflow: hidden;
}

.price-monitor::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, #409eff, #36D9FF);
  border-radius: 20px 20px 0 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.9);
  background: rgba(250, 252, 255, 0.7);
}

.header-icon {
  font-size: 24px;
  color: #409eff;
  background: linear-gradient(135deg, rgba(64, 158, 255, 0.15), rgba(54, 217, 255, 0.15));
  border-radius: 12px;
  padding: 12px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.2);
  transition: all 0.3s ease;
}

.header-icon:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
}

.header-title {
  font-size: 22px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #2c3e50, #409eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.monitor-list {
  padding: 20px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 16px;
}

.symbols-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

@media (max-width: 768px) {
  .symbols-grid {
    grid-template-columns: 1fr;
  }
  
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .header-actions {
    display: flex;
    gap: 8px;
  }
}
</style>