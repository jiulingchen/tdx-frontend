<template>
  <div class="price-monitor">
    <div class="monitor-header">
      <h3 class="title">价格监控</h3>
      <div class="controls">
        <el-button 
          size="small" 
          @click="addSymbol"
          :icon="Plus"
        >
          添加标的
        </el-button>
        <el-button 
          size="small" 
          @click="refreshAll"
          :loading="refreshing"
          :disabled="refreshing"
        >
          刷新全部
        </el-button>
      </div>
    </div>

    <div class="symbol-input" v-if="showAddForm">
      <StockSelect
        v-model="newSymbol"
        :market="newMarket"
        placeholder="搜索股票代码/名称"
        style="width: 320px; margin-right: 8px;"
        @select="(item) => { if (item) newMarket = item.market }"
      />
      <el-select v-model="newMarket" style="width: 100px; margin-right: 8px;">
        <el-option label="深市" value="SZ" />
        <el-option label="沪市" value="SH" />
      </el-select>
      <el-button 
        size="small" 
        type="primary" 
        @click="addSymbolToList"
        :disabled="!newSymbol.trim()"
      >
        添加
      </el-button>
      <el-button 
        size="small" 
        @click="cancelAdd"
      >
        取消
      </el-button>
    </div>

    <div class="monitor-grid">
      <div 
        v-for="item in monitoredSymbols" 
        :key="item.symbol"
        class="monitor-item"
      >
        <RealTimeQuoteCard 
          :symbol="item.symbol"
          :market="item.market"
          :auto-refresh-interval="5000"
          :show-refresh-controls="false"
        />
        <div class="item-actions">
          <el-button 
            size="small" 
            type="danger" 
            @click="removeSymbol(item.symbol)"
            :icon="Delete"
          >
            移除
          </el-button>
        </div>
      </div>
    </div>

    <div v-if="monitoredSymbols.length === 0" class="empty-state">
      <el-empty description="暂无监控标的">
        <el-button type="primary" @click="addSymbol">添加第一个标的</el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import RealTimeQuoteCard from './RealTimeQuoteCard.vue'
import { useMarketStore } from '../stores/market'
import StockSelect from './StockSelect.vue'

interface MonitoredSymbol {
  symbol: string
  market: 'SH' | 'SZ'
}

const marketStore = useMarketStore()

// 响应式状态
const showAddForm = ref(false)
const newSymbol = ref('')
const newMarket = ref<'SH' | 'SZ'>('SZ')
const refreshing = ref(false)

// 从localStorage加载监控列表
const loadMonitoredSymbols = (): MonitoredSymbol[] => {
  try {
    const saved = localStorage.getItem('tdx-monitored-symbols')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

const saveMonitoredSymbols = (symbols: MonitoredSymbol[]) => {
  try {
    localStorage.setItem('tdx-monitored-symbols', JSON.stringify(symbols))
  } catch (error) {
    console.error('Failed to save monitored symbols:', error)
  }
}

const monitoredSymbols = ref<MonitoredSymbol[]>(loadMonitoredSymbols())

// 方法
const addSymbol = () => {
  showAddForm.value = true
  newSymbol.value = ''
  newMarket.value = 'SZ'
}

const addSymbolToList = () => {
  const symbol = newSymbol.value.trim().toUpperCase()
  if (!symbol) return
  
  // 检查是否已存在
  if (monitoredSymbols.value.some(item => item.symbol === symbol)) {
    ElMessage.warning('该标的已在监控列表中')
    return
  }
  
  // 添加到列表
  const newItem: MonitoredSymbol = {
    symbol,
    market: newMarket.value
  }
  
  monitoredSymbols.value.push(newItem)
  saveMonitoredSymbols(monitoredSymbols.value)
  
  // 立即获取数据
  marketStore.fetchQuote(symbol, newMarket.value)
  
  // 重置表单
  showAddForm.value = false
  newSymbol.value = ''
  newMarket.value = 'SZ'
  
  ElMessage.success(`已添加 ${symbol} 到监控列表`)
}

const cancelAdd = () => {
  showAddForm.value = false
  newSymbol.value = ''
  newMarket.value = 'SZ'
}

const removeSymbol = (symbol: string) => {
  const index = monitoredSymbols.value.findIndex(item => item.symbol === symbol)
  if (index > -1) {
    monitoredSymbols.value.splice(index, 1)
    saveMonitoredSymbols(monitoredSymbols.value)
    
    // 清除缓存
    marketStore.invalidateSymbol(symbol)
    
    ElMessage.success(`已移除 ${symbol} 从监控列表`)
  }
}

const refreshAll = async () => {
  if (refreshing.value) return
  
  refreshing.value = true
  try {
    const promises = monitoredSymbols.value.map(item => 
      marketStore.fetchQuote(item.symbol, item.market)
    )
    
    await Promise.allSettled(promises)
    ElMessage.success('刷新完成')
  } catch (error) {
    ElMessage.error('刷新失败')
  } finally {
    refreshing.value = false
  }
}

// 自动刷新所有监控的标的
const startAutoRefresh = () => {
  const interval = setInterval(() => {
    monitoredSymbols.value.forEach(item => {
      marketStore.fetchQuote(item.symbol, item.market)
    })
  }, 10000) // 10秒刷新一次
  
  return interval
}

// 生命周期
onMounted(() => {
  // 加载所有监控标的的数据
  monitoredSymbols.value.forEach(item => {
    marketStore.fetchQuote(item.symbol, item.market)
  })
  
  // 启动自动刷新
  const refreshInterval = startAutoRefresh()
  
  onUnmounted(() => {
    clearInterval(refreshInterval)
  })
})
</script>

<style scoped>
.price-monitor {
  padding: 20px;
}

.monitor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.controls {
  display: flex;
  gap: 8px;
}

.symbol-input {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.monitor-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.monitor-item {
  position: relative;
}

.item-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.monitor-item:hover .item-actions {
  opacity: 1;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

@media (max-width: 768px) {
  .price-monitor {
    padding: 16px;
  }
  
  .monitor-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .monitor-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .symbol-input {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .symbol-input .el-input,
  .symbol-input .el-select {
    width: 100% !important;
    margin-right: 0 !important;
  }
}
</style> 