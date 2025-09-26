import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { type BacktestConfigPayload, useBacktestStore } from '@/stores/backtest'

export function useBacktestConfig() {
  const router = useRouter()
  const store = useBacktestStore()

  // 响应式数据
  const startDate = ref('')
  const endDate = ref('')
  const symbolsInput = ref('000001.SZ, 000002.SZ')
  const paramKey = ref('')
  const paramValue = ref('')
  const paramSet = ref<Record<string, string | number | boolean>>({})
  const running = ref(false)

  // 添加参数
  const addParam = () => {
    const key = paramKey.value.trim()
    if (!key) return
    paramSet.value = { ...paramSet.value, [key]: paramValue.value }
    paramKey.value = ''
    paramValue.value = ''
  }

  // 移除参数
  const removeParam = (key: string) => {
    const next = { ...paramSet.value }
    delete next[key]
    paramSet.value = next
  }

  // 提交回测配置
  const onSubmit = async () => {
    const payload: BacktestConfigPayload = {
      date_range: { start: startDate.value, end: endDate.value },
      symbols: symbolsInput.value.split(',').map((s) => s.trim()).filter(Boolean),
      params: { ...paramSet.value },
    }
    running.value = true
    try {
      await store.runBacktest(payload)
      router.push({ name: 'backtest-results' })
    } finally {
      running.value = false
    }
  }

  return {
    // 响应式数据
    startDate,
    endDate,
    symbolsInput,
    paramKey,
    paramValue,
    paramSet,
    running,
    
    // 方法
    addParam,
    removeParam,
    onSubmit
  }
}
