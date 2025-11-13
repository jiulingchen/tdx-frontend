import { ref, computed } from 'vue'
import type { StrategyInfo, StrategyRunRequest } from '@/modules/strategy/strategy'
import { strategyApi } from '@/modules/strategy/strategy'

export function useStrategyManagement() {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const items = ref<StrategyInfo[]>([])
  const keyword = ref('')
  const selected = ref<StrategyInfo | null>(null)
  const paramsModel = ref<Record<string, any>>({})
  const running = ref(false)

  const filteredItems = computed(() => {
    if (!keyword.value) return items.value
    const k = keyword.value.toLowerCase()
    return items.value.filter(s =>
      s.name?.toLowerCase().includes(k) ||
      (s.description || '').toLowerCase().includes(k) ||
      (s.author || '').toLowerCase().includes(k) ||
      (s.tags || []).some(t => (t || '').toLowerCase().includes(k))
    )
  })

  async function fetchAll(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const res = await strategyApi.listDetail()
      items.value = res.items || []
      if (items.value.length === 0) {
        error.value = '未找到策略数据'
      }
    } catch (err: any) {
      error.value = err?.message || '加载策略列表失败'
      items.value = []
      console.error('Failed to fetch strategies:', err)
    } finally {
      loading.value = false
    }
  }

  function openEdit(item: StrategyInfo): void {
    selected.value = item
    // 初始化参数表单模型
    const next: Record<string, any> = {}
    const schema = item.params || {}
    Object.entries(schema).forEach(([key, def]) => {
      const d = (def as any)?.default
      next[key] = d !== undefined ? d : ''
    })
    paramsModel.value = next
  }

  function closeEdit(): void {
    selected.value = null
    paramsModel.value = {}
  }

  async function runStrategy(payload: Omit<StrategyRunRequest, 'params'> & { params?: Record<string, any> }): Promise<void> {
    running.value = true
    try {
      const finalPayload: StrategyRunRequest = {
        model_name: payload.model_name,
        symbols: payload.symbols,
        market: payload.market,
        params: payload.params || {}
      }
      await strategyApi.run(finalPayload)
    } finally {
      running.value = false
    }
  }

  async function reloadModels(): Promise<void> {
    await strategyApi.reloadModels()
    await fetchAll()
  }

  function clearError(): void {
    error.value = null
  }

  return {
    // state
    loading,
    error,
    items,
    keyword,
    filteredItems,
    selected,
    paramsModel,
    running,
    // actions
    fetchAll,
    openEdit,
    closeEdit,
    runStrategy,
    reloadModels,
    clearError,
  }
}


