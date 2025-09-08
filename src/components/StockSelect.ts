import { ref, watch, onUnmounted } from 'vue'
import http from '../api/http'

// 将 Props 接口改为类型别名
export type Props = {
  modelValue: string
  market: 'SH' | 'SZ'
  placeholder?: string
  limit?: number
}

export interface StockItem {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
}

export const defaultProps = {
  modelValue: '',
  placeholder: '搜索股票代码/名称',
  limit: undefined  // 不传 limit 时获取所有数据
}

// 将 Emits 接口改为类型别名
export type Emits = {
  (e: 'update:modelValue', value: string): void
  (e: 'select', item: StockItem | null): void
}

export const useStockSelect = (props: Props, emit: (e: any, ...args: any[]) => void) => {
  const internalValue = ref(props.modelValue)
  const options = ref<StockItem[]>([])
  const loading = ref(false)
  let debounceTimer: number | null = null
  let lastQuery = ''

  watch(
    () => props.modelValue,
    (val) => {
      internalValue.value = val
    }
  )

  const normalizeItems = (data: any): StockItem[] => {
    if (!data) return []
    if (Array.isArray(data.items)) return data.items as StockItem[]
    if (Array.isArray(data.data)) return data.data as StockItem[]
    if (Array.isArray(data)) return data as StockItem[]
    return []
  }

  const fetchList = async (query: string) => {
    try {
      loading.value = true
      // 构建请求参数，只有当 limit 有值时才传递
      const params: any = { market: props.market }
      if (props.limit !== undefined) {
        params.limit = props.limit
      }
      
      const res = await http.get('/api/market/list', { params })
      const items = normalizeItems(res.data)
      // 前端模糊过滤：代码或名称包含
      const q = query.trim().toUpperCase()
      const filtered = q
        ? items.filter(
            (it) =>
              it.symbol.toUpperCase().includes(q) ||
              (it.name || '').toUpperCase().includes(q)
          )
        : items
      options.value = filtered.slice(0, 100) // 控制下拉长度
    } catch (e) {
      options.value = []
    } finally {
      loading.value = false
    }
  }

  const onRemoteSearch = (query: string) => {
    lastQuery = query
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      fetchList(lastQuery)
    }, 250) as unknown as number
  }

  const onChange = (val: string) => {
    emit('update:modelValue', val)
    const selected = options.value.find((o) => o.symbol === val) || null
    emit('select', selected)
  }

  onUnmounted(() => {
    if (debounceTimer) clearTimeout(debounceTimer)
  })

  const formatLabel = (item: StockItem) => `${item.symbol}  ${item.name} (${item.market})`

  return {
    internalValue,
    options,
    loading,
    onRemoteSearch,
    onChange,
    formatLabel
  }
}