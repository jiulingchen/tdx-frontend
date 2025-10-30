<template>
  <div class="etf-quick-query">
    <div class="query-header">
      <h3>ETF快速查询</h3>
      <p>输入ETF代码，获取实时行情数据</p>
    </div>
    
    <div class="query-form">
      <div class="input-group">
        <div class="search-container">
          <EtfSearchInput
            v-model="querySymbol"
            :market="selectedMarket"
            placeholder="输入ETF代码或名称搜索"
            :loading="loading"
            @select="handleEtfSelect"
            @change="onSymbolInput"
          />
        </div>
        
        <el-select
          v-model="selectedMarket"
          placeholder="选择市场"
          size="large"
          style="width: 120px; margin-left: 12px;"
        >
          <el-option label="上交所" value="SH" />
          <el-option label="深交所" value="SZ" />
        </el-select>
        
        <el-button
          type="primary"
          size="large"
          :loading="loading"
          @click="handleQuery"
          style="margin-left: 12px;"
        >
          查询
        </el-button>
        
        <el-button
          size="large"
          @click="handleClear"
          style="margin-left: 8px;"
        >
          清空
        </el-button>
      </div>
      
      <div class="query-tips">
        <el-tag type="info" size="small">上交所ETF: 510xxx, 511xxx, 512xxx, 513xxx, 515xxx, 516xxx, 517xxx, 518xxx, 588xxx</el-tag>
        <el-tag type="info" size="small" style="margin-left: 8px;">深交所ETF: 159xxx</el-tag>
      </div>
    </div>
    
    <div class="popular-etfs">
      <h4>热门ETF</h4>
      <div class="etf-tags">
        <el-tag
          v-for="etf in popularEtfs"
          :key="etf.symbol"
          :type="etf.type"
          effect="plain"
          class="etf-tag"
          @click="selectEtf(etf)"
        >
          {{ etf.symbol }} {{ etf.name }}
        </el-tag>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Search } from '@element-plus/icons-vue'
import EtfSearchInput from './EtfSearchInput.vue'

interface EtfInfo {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
  type: 'primary' | 'success' | 'warning' | 'info'
}

interface Props {
  querySymbol?: string
  market?: 'SH' | 'SZ'
}

interface Emits {
  (e: 'query', symbol: string, market: 'SH' | 'SZ'): void
  (e: 'clear'): void
  (e: 'update:querySymbol', value: string): void
  (e: 'update:market', value: 'SH' | 'SZ'): void
}

const props = withDefaults(defineProps<Props>(), {
  querySymbol: '',
  market: 'SH'
})

const emit = defineEmits<Emits>()

// 响应式数据
const querySymbol = ref(props.querySymbol)
const selectedMarket = ref<'SH' | 'SZ'>(props.market)
const loading = ref(false)

// 热门ETF列表
const popularEtfs: EtfInfo[] = [
  { symbol: '510050', name: '华夏上证50ETF', market: 'SH', type: 'primary' },
  { symbol: '510300', name: '华泰柏瑞沪深300ETF', market: 'SH', type: 'success' },
  { symbol: '159919', name: '嘉实沪深300ETF', market: 'SZ', type: 'success' },
  { symbol: '512000', name: '华安中证银行ETF', market: 'SH', type: 'warning' },
  { symbol: '159001', name: '易方达深证100ETF', market: 'SZ', type: 'info' },
  { symbol: '515050', name: '华夏中证5G通信主题ETF', market: 'SH', type: 'primary' },
  { symbol: '512760', name: '国泰CES半导体芯片ETF', market: 'SH', type: 'warning' },
  { symbol: '159928', name: '汇添富中证主要消费ETF', market: 'SZ', type: 'success' }
]

// 方法
const handleQuery = async () => {
  if (!querySymbol.value.trim()) {
    ElMessage.warning('请输入ETF代码')
    return
  }

  loading.value = true
  
  try {
    // 根据代码前缀自动推断市场
    const market = inferMarketFromSymbol(querySymbol.value)
    selectedMarket.value = market
    
    emit('query', querySymbol.value.trim(), market)
    emit('update:querySymbol', querySymbol.value.trim())
    emit('update:market', market)
  } catch (error) {
    console.error('查询失败:', error)
    ElMessage.error('查询失败，请重试')
  } finally {
    loading.value = false
  }
}

const handleClear = () => {
  querySymbol.value = ''
  selectedMarket.value = 'SH'
  emit('clear')
  emit('update:querySymbol', '')
  emit('update:market', 'SH')
}

const selectEtf = (etf: EtfInfo) => {
  querySymbol.value = etf.symbol
  selectedMarket.value = etf.market
  handleQuery()
}

// 处理智能搜索选择
const handleEtfSelect = (item: any) => {
  querySymbol.value = item.symbol
  selectedMarket.value = item.market
  handleQuery()
}

const onSymbolInput = (value: string) => {
  emit('update:querySymbol', value)
}

// 根据代码前缀推断市场
const inferMarketFromSymbol = (symbol: string): 'SH' | 'SZ' => {
  if (!symbol) return 'SH'
  
  // 上交所ETF代码
  if (symbol.startsWith('510') || symbol.startsWith('511') || 
      symbol.startsWith('512') || symbol.startsWith('513') ||
      symbol.startsWith('515') || symbol.startsWith('516') ||
      symbol.startsWith('517') || symbol.startsWith('518') ||
      symbol.startsWith('588')) {
    return 'SH'
  }
  
  // 深交所ETF代码
  if (symbol.startsWith('159')) {
    return 'SZ'
  }
  
  // 默认返回上交所
  return 'SH'
}
</script>

<style scoped>
.etf-quick-query {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.query-header {
  margin-bottom: 20px;
}

.query-header h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.query-header p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.query-form {
  margin-bottom: 24px;
}

.input-group {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.search-container {
  flex: 1;
  min-width: 300px;
}

.query-tips {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.popular-etfs h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.etf-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.etf-tag {
  cursor: pointer;
  transition: all 0.3s;
  padding: 8px 12px;
  border-radius: 6px;
}

.etf-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

@media (max-width: 768px) {
  .input-group {
    flex-direction: column;
    align-items: stretch;
  }
  
  .input-group .el-input,
  .input-group .el-select,
  .input-group .el-button {
    margin: 4px 0;
    width: 100%;
  }
  
  .query-tips {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
