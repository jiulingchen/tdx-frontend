import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

export interface Props {
  querySymbol?: string
  market?: 'SH' | 'SZ'
  loading?: boolean
}

export interface Emits {
  (e: 'update:querySymbol', value: string): void
  (e: 'update:market', value: 'SH' | 'SZ'): void
  (e: 'query', symbol: string, market: 'SH' | 'SZ'): void
  (e: 'clear'): void
}

export const defaultProps = {
  querySymbol: '',
  market: 'SH',
  loading: false
}

export const useEtfQuickQuerySection = (props: Props, emit: (e: any, ...args: any[]) => void) => {
  // 本地响应式状态
  // 确保querySymbol是字符串类型
  const querySymbol = typeof props.querySymbol === 'string' ? props.querySymbol : '';
  const localQuerySymbol = ref(querySymbol)
  const localMarket = ref(props.market || 'SH')

  // 监听props变化
  watch(() => props.querySymbol, (newVal) => {
    // 确保newVal是字符串类型
    const value = typeof newVal === 'string' ? newVal : '';
    localQuerySymbol.value = value || ''
  }, { immediate: true })

  watch(() => props.market, (newVal) => {
    localMarket.value = newVal || 'SH'
  }, { immediate: true })

  // 验证ETF代码或名称
  const validateSymbol = (symbol: string): boolean => {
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

  // 方法
  const onMarketChange = (value: string) => {
    localMarket.value = value as 'SH' | 'SZ'
    emit('update:market', value as 'SH' | 'SZ')
  }

  const onEtfSelect = (item: any) => {
    // 只有当选择了有效的ETF项目时才处理
    if (item && item.symbol && item.market) {
      localMarket.value = item.market
      emit('update:market', item.market)
      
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
      ElMessage.warning('请输入ETF代码或名称进行搜索')
      return
    }

    // 验证ETF代码或名称
    if (!validateSymbol(symbol)) {
      ElMessage.warning('请输入有效的ETF代码（6位数字）或ETF名称（至少2个字符）')
      return
    }

    // 根据代码前缀自动推断市场
    const market = inferMarketFromSymbol(symbol)
    localMarket.value = market

    emit('update:querySymbol', symbol)
    emit('update:market', market)
    emit('query', symbol, market)
  }

  const clearQuery = () => {
    localQuerySymbol.value = ''
    localMarket.value = 'SH'
    emit('update:querySymbol', '')
    emit('update:market', 'SH')
    emit('clear')
  }

  const setQuickQuery = (symbol: string, market: 'SH' | 'SZ') => {
    // 验证参数有效性
    if (!symbol || !market) {
      return
    }
    
    localQuerySymbol.value = symbol
    localMarket.value = market
    emit('update:querySymbol', symbol)
    emit('update:market', market)
    // 延迟触发查询，确保状态已更新
    setTimeout(() => {
      // 确保传递给查询的symbol是字符串
      const querySymbol = typeof symbol === 'string' ? symbol : '';
      emit('query', querySymbol, market)
    }, 0)
  }

  return {
    localQuerySymbol,
    localMarket,
    onMarketChange,
    onEtfSelect,
    handleQuery,
    clearQuery,
    setQuickQuery
  }
}