import { ref, watch } from 'vue'
import { 
  DataBoard,
  Search
} from '@element-plus/icons-vue'

export interface StockItem {
  symbol: string
  name: string
  market: string
}

export interface Props {
  listMarket?: 'SH' | 'SZ'
  loading?: boolean
  items?: StockItem[]
  page?: number
  pageSize?: number
  total?: number
}

export interface Emits {
  (e: 'update:listMarket', value: 'SH' | 'SZ'): void
  (e: 'fetch-list'): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
}

export const defaultProps = {
  listMarket: 'SZ',
  loading: false,
  items: () => [],
  page: 1,
  pageSize: 100,
  total: 0
}

// 组合式函数
export function useStockListSection(props: Props, emit: (e: any, ...args: any[]) => void) {
  // 响应式状态
  const localListMarket = ref(props.listMarket)

  // 监听props变化
  watch(() => props.listMarket, (newVal) => {
    localListMarket.value = newVal
  })

  const onMarketChange = (value: string) => {
    emit('update:listMarket', value as 'SH' | 'SZ')
    // 不再在这里触发fetch-list，让父组件在接收到update:listMarket事件后决定是否获取数据
  }

  const handleFetchList = () => {
    emit('fetch-list')
  }

  const onPageChange = (page: number) => {
    emit('page-change', page)
  }

  const onSizeChange = (size: number) => {
    emit('size-change', size)
  }

  return {
    localListMarket,
    onMarketChange,
    handleFetchList,
    onPageChange,
    onSizeChange
  }
}