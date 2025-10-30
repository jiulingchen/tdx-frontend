<template>
  <div class="etf-search-input">
    <el-autocomplete
      v-model="inputValue"
      :fetch-suggestions="fetchSuggestions"
      :placeholder="placeholder"
      :trigger-on-focus="true"
      :debounce="300"
      :popper-class="'etf-search-popper'"
      size="large"
      clearable
      @select="handleSelect"
      @change="handleChange"
      @focus="handleFocus"
      @blur="handleBlur"
    >
      <template #default="{ item }">
        <div class="suggestion-item">
          <div class="suggestion-main">
            <span class="symbol">{{ item.symbol }}</span>
            <span class="name">{{ item.name }}</span>
          </div>
          <div class="suggestion-meta">
            <el-tag :type="item.market === 'SH' ? 'primary' : 'success'" size="small">
              {{ item.market === 'SH' ? '上交所' : '深交所' }}
            </el-tag>
            <span class="category">{{ item.category }}</span>
          </div>
        </div>
      </template>
      
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
      
      <template #suffix>
        <el-icon v-if="loading" class="is-loading"><Loading /></el-icon>
      </template>
    </el-autocomplete>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Search, Loading } from '@element-plus/icons-vue'

interface EtfSuggestion {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
  category: string
  value: string
}

interface Props {
  modelValue?: string
  market?: 'SH' | 'SZ'
  placeholder?: string
  loading?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'select', item: EtfSuggestion): void
  (e: 'change', value: string): void
  (e: 'focus'): void
  (e: 'blur'): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  market: 'SH',
  placeholder: '输入ETF代码或名称搜索',
  loading: false
})

const emit = defineEmits<Emits>()

// 响应式数据
const inputValue = ref(props.modelValue)
const suggestions = ref<EtfSuggestion[]>([])
const isLoading = ref(false)

// 热门ETF数据
const popularEtfs: EtfSuggestion[] = [
  { symbol: '510050', name: '华夏上证50ETF', market: 'SH', category: '宽基指数', value: '510050' },
  { symbol: '510300', name: '华泰柏瑞沪深300ETF', market: 'SH', category: '宽基指数', value: '510300' },
  { symbol: '159919', name: '嘉实沪深300ETF', market: 'SZ', category: '宽基指数', value: '159919' },
  { symbol: '512000', 'name': '华安中证银行ETF', market: 'SH', category: '行业主题', value: '512000' },
  { symbol: '515050', name: '华夏中证5G通信主题ETF', market: 'SH', category: '行业主题', value: '515050' },
  { symbol: '512760', name: '国泰CES半导体芯片ETF', market: 'SH', category: '行业主题', value: '512760' },
  { symbol: '159001', name: '易方达深证100ETF', market: 'SZ', category: '宽基指数', value: '159001' },
  { symbol: '159928', name: '汇添富中证主要消费ETF', market: 'SZ', category: '行业主题', value: '159928' },
  { symbol: '588000', name: '华夏科创50ETF', market: 'SH', category: '宽基指数', value: '588000' },
  { symbol: '159995', name: '华夏国证半导体芯片ETF', market: 'SZ', category: '行业主题', value: '159995' }
]

// 监听modelValue变化
watch(() => props.modelValue, (newVal) => {
  inputValue.value = newVal || ''
}, { immediate: true })

// 监听inputValue变化
watch(inputValue, (newVal) => {
  emit('update:modelValue', newVal)
})

// 获取建议列表
const fetchSuggestions = async (queryString: string, callback: (suggestions: EtfSuggestion[]) => void) => {
  if (!queryString || queryString.length < 1) {
    // 显示热门ETF
    callback(popularEtfs.slice(0, 8))
    return
  }

  isLoading.value = true
  
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 200))
    
    // 过滤ETF数据
    const filtered = popularEtfs.filter(etf => 
      etf.symbol.includes(queryString) || 
      etf.name.includes(queryString) ||
      etf.category.includes(queryString)
    )
    
    // 按匹配度排序
    const sorted = filtered.sort((a, b) => {
      const aSymbolMatch = a.symbol.startsWith(queryString) ? 1 : 0
      const bSymbolMatch = b.symbol.startsWith(queryString) ? 1 : 0
      const aNameMatch = a.name.includes(queryString) ? 1 : 0
      const bNameMatch = b.name.includes(queryString) ? 1 : 0
      
      return (bSymbolMatch + bNameMatch) - (aSymbolMatch + aNameMatch)
    })
    
    callback(sorted.slice(0, 10))
  } catch (error) {
    console.error('获取ETF建议失败:', error)
    callback([])
  } finally {
    isLoading.value = false
  }
}

// 处理选择
const handleSelect = (item: EtfSuggestion) => {
  inputValue.value = item.symbol
  emit('select', item)
}

// 处理输入变化
const handleChange = (value: string) => {
  inputValue.value = value
  emit('change', value)
}

// 处理焦点事件
const handleFocus = () => {
  emit('focus')
}

const handleBlur = () => {
  emit('blur')
}
</script>

<style scoped>
.etf-search-input {
  width: 100%;
}

:deep(.etf-search-popper) {
  max-height: 300px;
  overflow-y: auto;
}

.suggestion-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.symbol {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.name {
  color: #666;
  font-size: 12px;
}

.suggestion-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.category {
  font-size: 11px;
  color: #999;
}

:deep(.el-autocomplete-suggestion__list) {
  padding: 0;
}

:deep(.el-autocomplete-suggestion__item) {
  padding: 0;
  height: auto;
  line-height: normal;
}

:deep(.el-autocomplete-suggestion__item:hover) {
  background-color: #f5f7fa;
}
</style>
