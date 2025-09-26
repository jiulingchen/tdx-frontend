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
import {DataLine} from '@element-plus/icons-vue'
import MonitorItemCard from '../MonitorItemCard.vue'
import { useMonitorList } from '@/modules/market/PriceMonitorSection/monitorList'
import '@/assets/styles/market/MonitorList.css'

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

const { onAddSymbol, onRemoveSymbol } = useMonitorList(props, emit)
</script>