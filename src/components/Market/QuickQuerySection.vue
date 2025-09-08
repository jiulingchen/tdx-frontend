<template>
  <el-card class="quick-query-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Search /></el-icon>
          <span class="header-title">快速查询</span>
        </div>
        <el-button size="small" type="info" plain @click="clearQuery">
          <el-icon><Refresh /></el-icon>
          清空
        </el-button>
      </div>
    </template>
    
    <div class="query-container">
      <div class="query-form">
        <div class="form-row">
          <div class="form-item">
            <label class="form-label">选择市场</label>
            <el-select 
              v-model="localQueryMarket" 
              class="market-select"
              placeholder="选择市场"
              @change="onMarketChange"
            >
              <el-option label="深市 (SZ)" value="SZ" />
              <el-option label="沪市 (SH)" value="SH" />
            </el-select>
          </div>
          
          <div class="form-item">
            <label class="form-label">股票代码/名称</label>
            <StockSelect 
              v-model="localQuerySymbol" 
              :market="localQueryMarket" 
              placeholder="输入股票代码或名称进行搜索"
              class="stock-select"
              @select="onStockSelect"
            />
          </div>
          
          <div class="form-item">
            <label class="form-label">&nbsp;</label>
            <el-button 
              type="primary" 
              size="large"
              @click="handleQuery"
              :loading="loading"
              :disabled="!localQuerySymbol.trim()"
              class="query-button"
            >
              <el-icon><Search /></el-icon>
              查询报价
            </el-button>
          </div>
        </div>
      </div>
      
      <!-- 快捷操作 -->
      <div class="quick-actions">
        <div class="actions-title">快捷操作</div>
        <div class="actions-list">
          <el-button size="small" @click="setQuickQuery('000001', 'SZ')" class="quick-btn">平安银行</el-button>
          <el-button size="small" @click="setQuickQuery('000002', 'SZ')" class="quick-btn">万科A</el-button>
          <el-button size="small" @click="setQuickQuery('600036', 'SH')" class="quick-btn">招商银行</el-button>
          <el-button size="small" @click="setQuickQuery('600519', 'SH')" class="quick-btn">贵州茅台</el-button>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { useQuickQuerySection } from './QuickQuerySection'
import './QuickQuerySection.css'
import StockSelect from '../StockSelect.vue'
import { 
  Search, 
  Refresh
} from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  querySymbol?: string
  queryMarket?: 'SH' | 'SZ'
  loading?: boolean
}>(), {
  querySymbol: '',
  queryMarket: 'SZ',
  loading: false
})

const emit = defineEmits<{
  (e: 'update:querySymbol', value: string): void
  (e: 'update:queryMarket', value: 'SH' | 'SZ'): void
  (e: 'query', symbol: string, market: 'SH' | 'SZ'): void
  (e: 'clear'): void
}>()

// 使用组合式函数
const {
  localQuerySymbol,
  localQueryMarket,
  onMarketChange,
  onStockSelect,
  handleQuery,
  clearQuery,
  setQuickQuery
} = useQuickQuerySection(props, emit)
</script>