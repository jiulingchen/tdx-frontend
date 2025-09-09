<template>
  <el-card class="stock-list-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><DataBoard /></el-icon>
          <span class="header-title">股票列表</span>
        </div>
        <div class="header-controls">
          <MarketSelector
            v-model="localListMarket"
            @change="onMarketChange"
          />
          <StockSearch
            v-model="searchKeyword"
            placeholder="搜索股票代码或名称"
            :loading="loading"
            @search="handleSearch"
          />
          <RefreshButton @click="handleRefresh" />
          <el-tag type="info" v-if="total" class="count-tag">总数：{{ total }}</el-tag>
          <el-tag type="success" v-if="items.length" class="count-tag">展示：{{ items.length }}</el-tag>
        </div>
      </div>
    </template>
    
    <StockTable
      :items="items"
      :loading="loading"
      @view-details="viewStockDetails"
    />
    
    <Pagination
      :page="page"
      :page-size="pageSize"
      :total="total"
      @page-change="onPageChange"
      @size-change="onSizeChange"
    />
  </el-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useStockListSection } from '../../modules/market/StockListSection'
import '@/assets/styles/market/StockListSection.css'
import { 
  DataBoard
} from '@element-plus/icons-vue'
import MarketSelector from './StockListSection/MarketSelector.vue'
import StockSearch from './StockListSection/StockSearch.vue'
import RefreshButton from './StockListSection/RefreshButton.vue'
import StockTable from './StockListSection/StockTable.vue'
import Pagination from './StockListSection/Pagination.vue'

const props = withDefaults(defineProps<{
  listMarket?: 'SH' | 'SZ'
  loading?: boolean
  items?: any[]
  page?: number
  pageSize?: number
  total?: number
}>(), {
  listMarket: 'SZ',
  loading: false,
  items: () => [],
  page: 1,
  pageSize: 100,
  total: 0
})

const emit = defineEmits<{
  (e: 'update:listMarket', value: 'SH' | 'SZ'): void
  (e: 'fetch-list'): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
  (e: 'search', keyword: string): void
  (e: 'refresh'): void
  (e: 'view-details', stock: any): void
}>()

// 使用组合式函数
const {
  localListMarket,
  searchKeyword,
  onMarketChange,
  handleFetchList,
  onPageChange,
  onSizeChange,
  handleSearch,
  handleRefresh,
  viewStockDetails
} = useStockListSection(props, emit)
</script>

<style scoped>
.stock-list-card {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  position: relative;
  overflow: hidden;
}

.stock-list-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #67c23a, #67c23a);
  border-radius: 18px 18px 0 0;
}

.card-header {
  margin-bottom: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8);
}

.header-icon {
  font-size: 22px;
  color: #67c23a;
  background: rgba(103, 194, 58, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.count-tag {
  margin: 0;
  border-radius: 12px;
  padding: 4px 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-controls {
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .header-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .count-tag {
    font-size: 12px;
  }
}
</style>