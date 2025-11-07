import { onUnmounted, ref, watch } from 'vue'
import http from '@/api/http'

// 将 Props 接口改为类型别名
export type Props = {
  modelValue: string
  market: 'SH' | 'SZ'
  placeholder?: string
  limit?: number
}

export interface EtfItem {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
}

export const defaultProps = {
  modelValue: '',
  market: 'SH' as 'SH' | 'SZ',
  placeholder: '搜索ETF代码/名称',
  limit: undefined  // 不传 limit 时获取所有数据
}

// 将 Emits 接口改为类型别名
export type Emits = {
  (e: 'update:modelValue', value: string): void
  (e: 'select', item: EtfItem | null): void
}

export const useEtfSelect = (props: Props, emit: (e: any, ...args: any[]) => void) => {
  // 确保modelValue是字符串类型
  const modelValue = typeof props.modelValue === 'string' ? props.modelValue : '';
  const internalValue = ref(modelValue)
  const options = ref<EtfItem[]>([])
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

  const normalizeItems = (data: any): EtfItem[] => {
    if (!data) return []
    
    // 尝试多种可能的响应结构
    let items: any[] = []
    
    // 结构1: data.items
    if (Array.isArray(data.items)) {
      items = data.items
    }
    // 结构2: data.data.items
    else if (Array.isArray(data.data?.items)) {
      items = data.data.items
    }
    // 结构3: data.data (数组)
    else if (Array.isArray(data.data)) {
      items = data.data
    }
    // 结构4: data 本身就是数组
    else if (Array.isArray(data)) {
      items = data
    }
    
    // 转换为 EtfItem 格式
    return items
      .filter((it: any) => {
        // 确保有 symbol 和 name 字段
        const hasSymbol = it && (it.symbol || it.code || it.id)
        const hasName = it && (it.name || it.nameCn || it.title)
        return hasSymbol && hasName
      })
      .map((it: any): EtfItem => {
        // 标准化数据格式
        return {
          symbol: it.symbol || it.code || it.id || '',
          name: it.name || it.nameCn || it.title || '',
          market: (it.market || props.market || 'SH') as 'SH' | 'SZ'
        }
      })
  }

  const fetchList = async (query: string) => {
    try {
      loading.value = true
      // 构建请求参数
      const marketValue = props.market;
      const params: any = { market: marketValue }
      if (props.limit !== undefined) {
        params.limit = props.limit
      }
      
      // 如果有关键字，添加到参数中
      if (query && query.trim()) {
        params.query = query.trim()
      }

      // 使用 /api/etf/list 获取所有数据，而不是分页接口
      const res = await http.get('/api/etf/list', { params })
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
      console.error('获取ETF列表失败:', e)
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
    }, 300) as unknown as number // 300ms防抖延迟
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

  const formatLabel = (item: EtfItem) => `${item.symbol}  ${item.name} (${item.market})`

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



