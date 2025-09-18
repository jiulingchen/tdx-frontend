import { onMounted, ref, computed } from 'vue'
import { strategyModuleApi as strategyApi } from '../modules/strategy'
import type { StrategyInfo } from '../modules/strategy/strategy'
import { ElMessage } from 'element-plus'

export function useStrategyList() {
  const loading = ref(false)
  const items = ref<StrategyInfo[]>([])
  const keyword = ref('')
  const onlyBuiltin = ref(false)
  const onlyPlugin = ref(false)
  const loadError = ref<string | null>(null)

  const ITEM_SIZE = 180 // approximate card height for virtual list
  const LIST_HEIGHT = 640

  const load = async () => {
    loading.value = true
    loadError.value = null
    try {
      const res = await strategyApi.listDetail()
      items.value = res.items || []
    } catch (e: any) {
      loadError.value = e?.message || '加载失败'
    } finally {
      loading.value = false
    }
  }

  const refreshModels = async () => {
    loading.value = true
    loadError.value = null
    try {
      await strategyApi.reloadModels()
      ElMessage.success('已刷新策略（热加载插件）')
    } catch (e: any) {
      loadError.value = e?.message || '刷新失败'
      ElMessage.error(loadError.value || '刷新失败')
    }
    await load()
  }

  const filtered = computed(() => {
    const k = keyword.value.trim().toLowerCase()
    return (items.value || [])
      .filter((it: StrategyInfo) => {
        if (onlyBuiltin.value && !it.is_builtin) return false
        if (onlyPlugin.value && it.is_builtin) return false
        return true
      })
      .filter((it: StrategyInfo) => {
        if (!k) return true
        return [it.name, it.description, (it.tags || []).join(' ')].filter(Boolean).join(' ').toLowerCase().includes(k)
      })
  })

  onMounted(async () => {
    await load()
  })

  return {
    loading,
    items,
    keyword,
    onlyBuiltin,
    onlyPlugin,
    loadError,
    ITEM_SIZE,
    LIST_HEIGHT,
    load,
    refreshModels,
    filtered
  }
}