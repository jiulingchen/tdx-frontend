import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

export interface Props {
  querySymbol?: string
  queryMarket?: 'SH' | 'SZ' | 'ALL'
  loading?: boolean
}

export interface Emits {
  (e: 'update:querySymbol', value: string): void
  (e: 'update:queryMarket', value: 'SH' | 'SZ' | 'ALL'): void
  (e: 'query', symbol: string, market: 'SH' | 'SZ' | 'ALL'): void
  (e: 'clear'): void
}

export const defaultProps = {
  querySymbol: '',
  queryMarket: 'SH',
  loading: false
}

export const useQuickQuerySection = (props: Props, emit: (e: any, ...args: any[]) => void) => {
  // 本地响应式状态
  // 确保querySymbol是字符串类型
  const querySymbol = typeof props.querySymbol === 'string' ? props.querySymbol : '';
  const localQuerySymbol = ref(querySymbol)
  const localQueryMarket = ref(props.queryMarket || 'SH')

  // 监听props变化
  watch(() => props.querySymbol, (newVal) => {
    // 确保newVal是字符串类型
    const value = typeof newVal === 'string' ? newVal : '';
    localQuerySymbol.value = value || ''
  }, { immediate: true })

  watch(() => props.queryMarket, (newVal) => {
    localQueryMarket.value = newVal || 'SH'
  }, { immediate: true })

  // 验证可转债代码或名称
  const validateSymbol = (symbol: string): boolean => {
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
  }

  // 方法
  const onMarketChange = (value: string) => {
    localQueryMarket.value = value as 'SH' | 'SZ' | 'ALL'
    emit('update:queryMarket', value as 'SH' | 'SZ' | 'ALL')
  }

  const onCbSelect = (item: any) => {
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
    // 确保localQuerySymbol.value是字符串类型
    const symbolValue = typeof localQuerySymbol.value === 'string' ? localQuerySymbol.value : '';
    const symbol = symbolValue.trim().toUpperCase()
    if (!symbol) {
      ElMessage.warning('请输入可转债代码或名称进行搜索')
      return
    }

    // 验证可转债代码或名称
    if (!validateSymbol(symbol)) {
      ElMessage.warning('请输入有效的可转债代码（6位数字）或可转债名称（至少2个字符）')
      return
    }

    emit('update:querySymbol', symbol)
    emit('query', symbol, localQueryMarket.value)
  }

  const clearQuery = () => {
    localQuerySymbol.value = ''
    localQueryMarket.value = 'SH'
    emit('update:querySymbol', '')
    emit('update:queryMarket', 'SH')
    emit('clear')
  }

  const setQuickQuery = (symbol: string, market: 'SH' | 'SZ' | 'ALL') => {
    localQuerySymbol.value = symbol
    localQueryMarket.value = market
    emit('update:querySymbol', symbol)
    emit('update:queryMarket', market)
    // 延迟触发查询，确保状态已更新
    setTimeout(() => {
      // 确保传递给查询的symbol是字符串
      const querySymbol = typeof symbol === 'string' ? symbol : '';
      emit('query', querySymbol, market)
    }, 0)
  }

  // 处理可转债代码变化
  const onSymbolChange = (value: string) => {
    localQuerySymbol.value = value
    emit('update:querySymbol', value)
  }

  return {
    localQuerySymbol,
    localQueryMarket,
    onMarketChange,
    onCbSelect,
    handleQuery,
    clearQuery,
    setQuickQuery,
    onSymbolChange
  }
}