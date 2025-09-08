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
        @select="(item: StockItem | null) => { if (item) newMarket = item.market }"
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
import { Plus, Delete } from '@element-plus/icons-vue'
import { usePriceMonitor } from './PriceMonitor.ts'
import type { StockItem } from './StockSelect.ts'
import './PriceMonitor.css'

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
} = usePriceMonitor()
</script>