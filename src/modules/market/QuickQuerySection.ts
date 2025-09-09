import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Search, 
  Refresh
} from '@element-plus/icons-vue'

export interface Props {
  querySymbol?: string
  queryMarket?: 'SH' | 'SZ'
  loading?: boolean
}

export interface Emits {
  (e: 'update:querySymbol', value: string): void
  (e: 'update:queryMarket', value: 'SH' | 'SZ'): void
  (e: 'query', symbol: string, market: 'SH' | 'SZ'): void
  (e: 'clear'): void
}

export const defaultProps = {
  querySymbol: '',
  queryMarket: 'SZ',
  loading: false
}

export const useQuickQuerySection = (props: Props, emit: (e: any, ...args: any[]) => void) => {
  // 本地响应式状态
  const localQuerySymbol = ref(props.querySymbol || '')
  const localQueryMarket = ref(props.queryMarket || 'SZ')

  // 监听props变化
  watch(() => props.querySymbol, (newVal) => {
    localQuerySymbol.value = newVal || ''
  }, { immediate: true })

  watch(() => props.queryMarket, (newVal) => {
    localQueryMarket.value = newVal || 'SZ'
  }, { immediate: true })

  // 验证股票代码或名称
  const validateSymbol = (symbol: string): boolean => {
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
  }

  // 方法
  const onMarketChange = (value: string) => {
    localQueryMarket.value = value as 'SH' | 'SZ'
    emit('update:queryMarket', value as 'SH' | 'SZ')
  }

  const onStockSelect = (item: any) => {
    if (item && item.market) {
      localQueryMarket.value = item.market
      emit('update:queryMarket', item.market)
    }
    
    if (item && item.symbol) {
      localQuerySymbol.value = item.symbol
      emit('update:querySymbol', item.symbol)
      // 自动触发查询
      handleQuery()
    }
  }

  const handleQuery = () => {
    const symbol = localQuerySymbol.value.trim().toUpperCase()
    if (!symbol) {
      ElMessage.warning('请输入股票代码或名称进行搜索')
      return
    }
    
    // 验证股票代码或名称
    if (!validateSymbol(symbol)) {
      ElMessage.warning('请输入有效的股票代码（6位数字）或股票名称（至少2个字符）')
      return
    }
    
    emit('update:querySymbol', symbol)
    emit('query', symbol, localQueryMarket.value)
  }

  const clearQuery = () => {
    localQuerySymbol.value = ''
    localQueryMarket.value = 'SZ'
    emit('update:querySymbol', '')
    emit('update:queryMarket', 'SZ')
    emit('clear')
  }

  const setQuickQuery = (symbol: string, market: 'SH' | 'SZ') => {
    localQuerySymbol.value = symbol
    localQueryMarket.value = market
    emit('update:querySymbol', symbol)
    emit('update:queryMarket', market)
    // 延迟触发查询，确保状态已更新
    setTimeout(() => {
      emit('query', symbol, market)
    }, 0)
  }

  // 处理股票代码变化
  const onSymbolChange = (value: string) => {
    localQuerySymbol.value = value
    emit('update:querySymbol', value)
  }

  return {
    localQuerySymbol,
    localQueryMarket,
    onMarketChange,
    onStockSelect,
    handleQuery,
    clearQuery,
    setQuickQuery,
    onSymbolChange
  }
}