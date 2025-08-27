import { reactive, ref, watch } from 'vue'

export interface TableState {
  page: number
  pageSize: number
  total: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  filters: Record<string, any>
}

export interface UseTableOptions<T> {
  initialPageSize?: number
  initialFilters?: Record<string, any>
  loader: (params: { page: number; pageSize: number; sortBy?: string; sortOrder?: 'asc' | 'desc'; filters: Record<string, any> }) => Promise<{ items: T[]; total: number }>
}

export function useTable<T = any>(options: UseTableOptions<T>) {
  const state = reactive<TableState>({
    page: 1,
    pageSize: options.initialPageSize ?? 20,
    total: 0,
    sortBy: undefined,
    sortOrder: undefined,
    filters: { ...(options.initialFilters || {}) },
  })

  const loading = ref(false)
  const rows = ref<T[]>([])
  const error = ref<any>(null)

  const setPage = (page: number) => (state.page = page)
  const setPageSize = (size: number) => { state.pageSize = size; state.page = 1 }
  const setSort = (by?: string, order?: 'asc' | 'desc') => { state.sortBy = by; state.sortOrder = order; state.page = 1 }
  const setFilters = (filters: Record<string, any>) => { state.filters = { ...filters }; state.page = 1 }

  const load = async () => {
    loading.value = true
    error.value = null
    try {
      const { items, total } = await options.loader({
        page: state.page,
        pageSize: state.pageSize,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
        filters: state.filters,
      })
      rows.value = items
      state.total = total
    } catch (e) {
      error.value = e
      throw e
    } finally {
      loading.value = false
    }
  }

  watch(() => [state.page, state.pageSize, state.sortBy, state.sortOrder, state.filters], () => { void load() }, { deep: true })

  return { state, loading, rows, error, setPage, setPageSize, setSort, setFilters, load }
}
