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
            <CbSearchInput
              v-model="localQuerySymbol"
              :market="localQueryMarket"
              placeholder="输入可转债代码或名称进行搜索"
              @select="onCbSelect"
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
      <QuickActions @quick-select="handleQuickSelect" />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useQuickQuerySection } from '../../modules/cb/CbQuickQuerySection'
import '@/assets/styles/market/QuickQuerySection.css'
import { Refresh, Search } from '@element-plus/icons-vue'
import MarketSelector from './QuickQuerySection/MarketSelector.vue'
import CbSearchInput from './QuickQuerySection/CbSearchInput.vue'
import QueryButton from './QuickQuerySection/QueryButton.vue'
import QuickActions from './QuickQuerySection/QuickActions.vue'

const props = withDefaults(defineProps<{
  querySymbol?: string
  queryMarket?: 'SH' | 'SZ' | 'ALL'
  loading?: boolean
}>(), {
  querySymbol: '',
  queryMarket: 'SH',
  loading: false
})

const emit = defineEmits<{
  (e: 'update:querySymbol', value: string): void
  (e: 'update:queryMarket', value: 'SH' | 'SZ' | 'ALL'): void
  (e: 'query', symbol: string, market: 'SH' | 'SZ' | 'ALL'): void
  (e: 'clear'): void
}>()

// 使用组合式函数
const {
  localQuerySymbol,
  localQueryMarket,
  onMarketChange,
  onCbSelect,
  handleQuery,
  clearQuery,
  setQuickQuery,
  onSymbolChange
} = useQuickQuerySection(props, emit)

// 处理快捷选择
const handleQuickSelect = (item: { symbol: string; name: string; market: string }) => {
  // 确保市场值是有效的
  const validMarket = item.market === 'SH' || item.market === 'SZ' ? item.market : 'SH';
  setQuickQuery(item.symbol, validMarket)
}

// 计算属性：判断查询是否有效
const isQueryValid = computed(() => {
  // 确保localQuerySymbol.value是字符串
  const symbolValue = typeof localQuerySymbol.value === 'string' ? localQuerySymbol.value : '';
  const symbol = symbolValue.trim()
  if (!symbol) return false

  // 如果是6位数字，认为是可转债代码
  if (/^[0-9]{6}$/.test(symbol)) {
    return true
  }

  // 如果是可转债名称（至少2个字符）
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