import { onUnmounted, ref, watch } from 'vue'
import http from '../../api/http'

// 将 Props 接口改为类型别名
export type Props = {
  modelValue: string
  market: 'SH' | 'SZ' | 'ALL'
  placeholder?: string
  limit?: number
}

export interface CbItem {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
}

export const defaultProps = {
  modelValue: '',
  market: 'SH' as 'SH' | 'SZ' | 'ALL',
  placeholder: '搜索可转债代码/名称',
  limit: undefined  // 不传 limit 时获取所有数据
}

// 将 Emits 接口改为类型别名
export type Emits = {
  (e: 'update:modelValue', value: string): void
  (e: 'select', item: CbItem | null): void
}

export const useCbSelect = (props: Props, emit: (e: any, ...args: any[]) => void) => {
  // 确保modelValue是字符串类型
  const modelValue = typeof props.modelValue === 'string' ? props.modelValue : '';
  const internalValue = ref(modelValue)
  const options = ref<CbItem[]>([])
  const loading = ref(false)
  let debounceTimer: number | null = null
  let lastQuery = ''

  watch(
    () => props.modelValue,
    (val) => {
      // 确保val是字符串类型
      const value = typeof val === 'string' ? val : '';
      internalValue.value = value || ''
    },
    { immediate: true }
  )

  const normalizeItems = (data: any): CbItem[] => {
    if (!data) return []
    if (Array.isArray(data.items)) return data.items as CbItem[]
    if (Array.isArray(data.data)) return data.data as CbItem[]
    if (Array.isArray(data)) return data as CbItem[]
    return []
  }

  const fetchList = async (query: string) => {
    try {
      loading.value = true
      // 构建请求参数，只有当 limit 有值时才传递
      // 当market为'ALL'时，使用'SH'作为默认值，避免API错误
      const marketValue = props.market === 'ALL' ? 'SH' : props.market;
      const params: any = { market: marketValue }
      if (props.limit !== undefined) {
        params.limit = props.limit
      }

      const res = await http.get('/api/cb/list', { params })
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
    }, 300) as unknown as number // 增加到300ms防抖延迟，提升用户体验
  }

  const onChange = (val: string) => {
    internalValue.value = val || ''
    emit('update:modelValue', val || '')
    const selected = options.value.find((o) => o.symbol === val) || null
    emit('select', selected)
  }

  // 添加清除搜索结果的方法
  const clearSearch = () => {
    options.value = []
    internalValue.value = ''
    emit('update:modelValue', '')
    emit('select', null)
  }

  onUnmounted(() => {
    if (debounceTimer) clearTimeout(debounceTimer)
  })

  const formatLabel = (item: CbItem) => `${item.symbol}  ${item.name} (${item.market})`

  return {
    internalValue,
    options,
    loading,
    onRemoteSearch,
    onChange,
    formatLabel,
    clearSearch
  }
}