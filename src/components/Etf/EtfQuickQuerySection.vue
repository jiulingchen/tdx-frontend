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
              v-model="localMarket"
              @change="onMarketChange"
            />
          </div>

          <div class="form-item flex-1">
            <EtfSearchInput
              v-model="localQuerySymbol"
              :market="localMarket"
              placeholder="输入ETF代码或名称搜索"
              @select="onEtfSelect"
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
import { Refresh, Search } from '@element-plus/icons-vue'
import { useEtfQuickQuerySection } from '../../modules/etf/EtfQuickQuerySection'
import MarketSelector from './EtfQuickQuerySection/MarketSelector.vue'
import EtfSearchInput from './EtfQuickQuerySection/EtfSearchInput.vue'
import QueryButton from './EtfQuickQuerySection/QueryButton.vue'
import QuickActions from './EtfQuickQuerySection/QuickActions.vue'
import '@/assets/styles/market/QuickQuerySection.css'

interface Props {
  querySymbol?: string
  market?: 'SH' | 'SZ'
  loading?: boolean
}

interface Emits {
  (e: 'query', symbol: string, market: 'SH' | 'SZ'): void
  (e: 'clear'): void
  (e: 'update:querySymbol', value: string): void
  (e: 'update:market', value: 'SH' | 'SZ'): void
}

const props = withDefaults(defineProps<Props>(), {
  querySymbol: '',
  market: 'SH',
  loading: false
})

const emit = defineEmits<Emits>()

// 使用组合式函数
const {
  localQuerySymbol,
  localMarket,
  onMarketChange,
  onEtfSelect,
  handleQuery,
  clearQuery,
  setQuickQuery
} = useEtfQuickQuerySection(props, emit)

// 计算属性：判断查询是否有效
const isQueryValid = computed(() => {
  // 确保localQuerySymbol.value是字符串
  const symbolValue = typeof localQuerySymbol.value === 'string' ? localQuerySymbol.value : '';
  const symbol = symbolValue.trim()
  if (!symbol) return false

  // 如果是6位数字，认为是ETF代码
  if (/^[0-9]{6}$/.test(symbol)) {
    return true
  }

  // 如果是ETF名称（至少2个字符）
  if (symbol.length >= 2) {
    return true
  }

  return false
})

// 处理快捷选择
const handleQuickSelect = (item: { symbol: string; name: string; market: string }) => {
  // 确保市场值是有效的
  const validMarket = item.market === 'SH' || item.market === 'SZ' ? item.market : 'SH';
  setQuickQuery(item.symbol, validMarket)
}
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