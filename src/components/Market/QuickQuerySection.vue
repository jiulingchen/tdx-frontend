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
            <MarketSelector
              v-model="localQueryMarket"
              @change="onMarketChange"
            />
          </div>

          <div class="form-item flex-1">
            <StockSearchInput
              v-model="localQuerySymbol"
              :market="localQueryMarket"
              placeholder="输入股票代码或名称进行搜索"
              @select="onStockSelect"
              @change="onSymbolChange"
            />
          </div>

          <div class="form-item">
            <QueryButton
              :loading="loading"
              :disabled="!isQueryValid"
              text="查询报价"
              @click="handleQuery"
            />
          </div>
        </div>
      </div>

      <!-- 快捷操作 -->
      <QuickActions @quick-select="setQuickQuery" />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import {computed} from 'vue'
import {useQuickQuerySection} from '@/modules/market/QuickQuerySection'
import '@/assets/styles/market/QuickQuerySection.css'
import {Refresh, Search} from '@element-plus/icons-vue'
import MarketSelector from './QuickQuerySection/MarketSelector.vue'
import StockSearchInput from './QuickQuerySection/StockSearchInput.vue'
import QueryButton from './QuickQuerySection/QueryButton.vue'
import QuickActions from './QuickQuerySection/QuickActions.vue'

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
  setQuickQuery,
  onSymbolChange
} = useQuickQuerySection(props, emit)

// 计算属性：判断查询是否有效
const isQueryValid = computed(() => {
  // 确保localQuerySymbol.value是字符串
  const symbolValue = typeof localQuerySymbol.value === 'string' ? localQuerySymbol.value : '';
  const symbol = symbolValue.trim()
  if (!symbol) return false

  // 如果是6位数字，认为是股票代码
  if (/^[0-9]{6}$/.test(symbol)) {
    return true
  }

  // 如果是股票名称（至少2个字符）
  if (symbol.length >= 2) {
    return true
  }

  return false
})
</script>

<style scoped>
/* 样式已移至独立的CSS文件中 */

.flex-1 {
  flex: 1;
}

/* 响应式设计 - 在小屏幕上调整布局 */
@media (max-width: 768px) {
  .flex-1 {
    flex: none;
  }
}
</style>
