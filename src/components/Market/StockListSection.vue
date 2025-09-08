<template>
  <el-card class="stock-list-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><DataBoard /></el-icon>
          <span class="header-title">股票列表</span>
        </div>
        <div class="header-controls">
          <el-select v-model="localListMarket" class="market-select" placeholder="选择市场" @change="onMarketChange">
            <el-option label="深市 (SZ)" value="SZ" />
            <el-option label="沪市 (SH)" value="SH" />
          </el-select>
          <el-button size="small" type="primary" :loading="loading" @click="handleFetchList">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-tag type="info" v-if="total" class="count-tag">总数：{{ total }}</el-tag>
          <el-tag type="success" v-if="items.length" class="count-tag">展示：{{ items.length }}</el-tag>
        </div>
      </div>
    </template>
    <el-table 
      :data="items" 
      size="small" 
      height="360" 
      v-loading="loading"
      class="stock-table"
      :header-cell-style="{ background: '#f5f7fa', fontWeight: 'bold' }"
      :row-class-name="tableRowClassName"
    >
      <el-table-column prop="symbol" label="代码" width="120" sortable>
        <template #default="scope">
          <span class="stock-code">{{ scope.row.symbol }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="名称" min-width="160" sortable>
        <template #default="scope">
          <span class="stock-name">{{ scope.row.name }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="market" label="市场" width="100" sortable>
        <template #default="scope">
          <el-tag :type="scope.row.market === 'SH' ? 'success' : 'warning'" size="small">
            {{ scope.row.market === 'SH' ? '沪市' : '深市' }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-container">
      <el-pagination
        background
        layout="prev, pager, next, sizes, jumper"
        :total="total"
        :page-size="pageSize"
        :current-page="page"
        @current-change="onPageChange"
        @size-change="onSizeChange"
        :page-sizes="[50,100,200,500]"
        class="stock-pagination"
      />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { useStockListSection } from './StockListSection'
import './StockListSection.css'
import { 
  DataBoard,
  Search
} from '@element-plus/icons-vue'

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
}>()

// 使用组合式函数
const {
  localListMarket,
  onMarketChange,
  handleFetchList,
  onPageChange,
  onSizeChange
} = useStockListSection(props, emit)

// 表格行样式
const tableRowClassName = (row: any) => {
  return row.rowIndex % 2 === 0 ? 'even-row' : 'odd-row'
}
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

.market-select {
  width: 220px;
}

.count-tag {
  margin: 0;
  border-radius: 12px;
  padding: 4px 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.stock-table {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.stock-code {
  font-weight: 700;
  color: #409eff;
  font-size: 15px;
}

.stock-name {
  font-weight: 600;
  color: #303133;
  font-size: 15px;
}

.even-row {
  background-color: #fafafa;
}

.odd-row {
  background-color: #ffffff;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding: 16px 0;
  border-top: 1px solid rgba(228, 231, 237, 0.8);
}

.stock-pagination {
  padding: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .market-select {
    width: 100%;
  }
  
  .header-controls {
    gap: 12px;
  }
  
  .pagination-container {
    justify-content: center;
  }
  
  .stock-code,
  .stock-name {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .header-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .market-select {
    width: 100%;
  }
  
  .stock-code,
  .stock-name {
    font-size: 13px;
  }
  
  .count-tag {
    font-size: 12px;
  }
}
</style>