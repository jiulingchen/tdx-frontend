import { ref, watch } from 'vue'
import type { FinancialListProps, FinancialListEmits, FinancialItem } from './types'

// 组合式函数
export function useFinancialList(props: FinancialListProps, emit: FinancialListEmits) {
  // 响应式状态
  const localListMarket = ref<'SH' | 'SZ'>(props.listMarket as 'SH' | 'SZ')
  const searchKeyword = ref('')

  // 监听props变化
  watch(() => props.listMarket, (newVal) => {
    localListMarket.value = newVal as 'SH' | 'SZ'
  })

  const onMarketChange = (value: 'SH' | 'SZ') => {
    emit('update:listMarket', value)
  }

  const onPageChange = (page: number) => {
    emit('page-change', page)
  }

  const onSizeChange = (size: number) => {
    emit('size-change', size)
  }

  const handleSearch = () => {
    emit('search', searchKeyword.value)
  }

  const handleRefresh = () => {
    // 清空搜索关键词并触发刷新
    searchKeyword.value = ''
    emit('refresh')
  }

  const viewDetails = (item: FinancialItem) => {
    emit('view-details', item)
  }

  return {
    localListMarket,
    searchKeyword,
    onMarketChange,
    onPageChange,
    onSizeChange,
    handleSearch,
    handleRefresh,
    viewDetails
  }
}