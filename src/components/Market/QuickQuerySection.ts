import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Search, 
  Refresh
} from '@element-plus/icons-vue'
import StockSelect from '../StockSelect.vue'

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
  })

  watch(() => props.queryMarket, (newVal) => {
    localQueryMarket.value = newVal || 'SZ'
  })

  // 方法
  const onMarketChange = (value: string) => {
    emit('update:queryMarket', value as 'SH' | 'SZ')
  }

  const onStockSelect = (item: any) => {
    if (item) {
      localQueryMarket.value = item.market
      emit('update:queryMarket', item.market)
    }
  }

  const handleQuery = () => {
    const symbol = localQuerySymbol.value.trim().toUpperCase()
    if (!symbol) {
      ElMessage.warning('请输入股票代码')
      return
    }
    
    emit('update:querySymbol', symbol)
    emit('query', symbol, localQueryMarket.value)
  }

  const clearQuery = () => {
    localQuerySymbol.value = ''
    emit('update:querySymbol', '')
    emit('clear')
  }

  const setQuickQuery = (symbol: string, market: 'SH' | 'SZ') => {
    localQuerySymbol.value = symbol
    localQueryMarket.value = market
    emit('update:querySymbol', symbol)
    emit('update:queryMarket', market)
    emit('query', symbol, market)
  }

  return {
    localQuerySymbol,
    localQueryMarket,
    onMarketChange,
    onStockSelect,
    handleQuery,
    clearQuery,
    setQuickQuery
  }
}