import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { sanitizeFilename } from '@/utils/security'

export function useStrategyDetail() {
  const route = useRoute()
  const name = computed(() => String(route.params.name || ''))
  const loading = ref(false)
  const item = ref<any>(null)
  const formModel = ref<Record<string, any>>({})

  const running = ref(false)
  const runError = ref<string | null>(null)
  const signals = ref<any[]>([])
  const validateErrors = ref<string[]>([])

  // 使用动态导入获取服务，避免直接依赖
  let strategyApi: any = null
  let useECharts: any = null
  
  // 初始化服务（通过动态导入，避免直接依赖）
  onMounted(async () => {
    const [strategyModule, eChartsModule] = await Promise.all([
      import('@/modules/strategy').catch(() => null),
      import('@/modules/ui/composables/useECharts').catch(() => null)
    ])
    
    if (strategyModule?.strategyServiceApi) {
      strategyApi = strategyModule.strategyServiceApi
    }
    
    if (eChartsModule?.useECharts) {
      useECharts = eChartsModule.useECharts
    }
  })

  // charts
  const timelineRef = ref<HTMLDivElement | null>(null)
  const distRef = ref<HTMLDivElement | null>(null)
  const timelineChart = ref<any>(null)
  const distChart = ref<any>(null)
  
  // 初始化图表（使用可选链，避免未初始化时出错）
  onMounted(async () => {
    if (useECharts) {
      timelineChart.value = useECharts(timelineRef)
      distChart.value = useECharts(distRef)
    }
  })

  onMounted(async () => {
    if (!strategyApi) return
    loading.value = true
    try {
      const res = await strategyApi.listDetail()
      item.value = (res.items || []).find((x: any) => x.name === name.value) || null
    } finally {
      loading.value = false
    }
  })

  const validate = (): boolean => {
    validateErrors.value = []
    if (!item.value || !item.value.params) return true
    for (const [key, field] of Object.entries(item.value.params)) {
      if (field.required) {
        const v = (formModel.value as any)[key]
        const isEmpty = v === undefined || v === null || (typeof v === 'string' && v.trim() === '')
        if (isEmpty) validateErrors.value.push(`${key} 为必填项`)
      }
      if ((field.type === 'number' || field.type === 'integer') && (formModel.value as any)[key] !== undefined) {
        const n = Number((formModel.value as any)[key])
        if (Number.isNaN(n)) validateErrors.value.push(`${key} 必须为数字`)
      }
    }
    return validateErrors.value.length === 0
  }

  const onSubmit = async (v: Record<string, any>) => {
    if (!item.value || !strategyApi) return
    formModel.value = v
    if (!validate()) return
    running.value = true
    runError.value = null
    signals.value = []
    try {
      const payload = {
        model_name: item.value.name,
        symbols: (v.symbols as string[]) || ['000001.SZ'],
        market: (v.market as string) || 'cn',
        params: v,
      }
      const res = await strategyApi.run(payload)
      signals.value = (res.items as any[]) || []
      renderCharts()
    } catch (e: any) {
      const details = e?.details
      if (details?.errors && Array.isArray(details.errors)) {
        const msgs = details.errors.map((er: any) => er.message || JSON.stringify(er)).join('; ')
        runError.value = `${e?.message || '运行失败'}：${msgs}`
      } else if (typeof details === 'string') {
        runError.value = `${e?.message || '运行失败'}：${details}`
      } else if (details?.message) {
        runError.value = details.message
      } else {
        runError.value = e?.message || '运行失败'
      }
    } finally {
      running.value = false
    }
  }

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(signals.value, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = sanitizeFilename(`${name.value}-signals.json`)
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadCSV = () => {
    const rows = [['symbol', 'market', 'signal', 'confidence', 'timestamp']]
    for (const s of signals.value) {
      rows.push([
        s.symbol,
        s.market,
        s.signal,
        s.confidence != null ? String(s.confidence) : '',
        s.timestamp || '',
      ])
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = sanitizeFilename(`${name.value}-signals.csv`)
    a.click()
    URL.revokeObjectURL(url)
  }

  function renderCharts() {
    if (!timelineChart.value || !distChart.value) return
    
    // timeline: count per day
    const byDay = new Map<string, number>()
    for (const s of signals.value) {
      const d = (s.timestamp || '').slice(0, 10) || '未知'
      byDay.set(d, (byDay.get(d) || 0) + 1)
    }
    const days = Array.from(byDay.keys()).sort()
    const counts = days.map(d => byDay.get(d) || 0)
    timelineChart.value?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: days },
      yAxis: { type: 'value' },
      dataZoom: [{ type: 'inside' }, { type: 'slider' }],
      series: [{ type: 'bar', data: counts, name: '信号数量' }],
    })

    // confidence histogram
    const conf = signals.value.map(s => {
      // 使用类型守卫检查 confidence 是否为数字
      if ('confidence' in s && typeof s.confidence === 'number') {
        return s.confidence
      }
      return NaN
    }).filter(v => !Number.isNaN(v))
    const bins = 10
    const edges = Array.from({ length: bins + 1 }, (_, i) => i / bins)
    const hist = Array.from({ length: bins }, () => 0)
    for (const v of conf) {
      const idx = Math.min(bins - 1, Math.max(0, Math.floor(v * bins)))
      hist[idx]++
    }
    const labels = edges.slice(0, -1).map((e, i) => `${(e*100).toFixed(0)}-${(edges[i+1]*100).toFixed(0)}%`)
    distChart.value?.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: labels },
      yAxis: { type: 'value' },
      series: [{ type: 'line', data: hist, name: '置信度直方', smooth: true, showSymbol: false }],
    })
  }

  watch(signals, () => { renderCharts() })

  return {
    // 响应式数据
    name,
    loading,
    item,
    formModel,
    running,
    runError,
    signals,
    validateErrors,
    
    // 图表引用
    timelineRef,
    distRef,
    timelineChart,
    distChart,
    
    // 方法
    validate,
    onSubmit,
    downloadJSON,
    downloadCSV,
    renderCharts
  }
}