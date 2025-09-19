import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import echarts from '../utils/echarts'
import { factorModuleApi as factorApi } from '@/modules/factor'

export function useFactors() {
  const keyword = ref('')
  const groups = ref<{ name: string; factors: string[] }[]>([])
  const activeFactor = ref('')

  const filteredGroups = computed(() => {
    const k = keyword.value.trim().toLowerCase()
    if (!k) return groups.value
    return groups.value
      .map(g => ({ name: g.name, factors: g.factors.filter(f => f.toLowerCase().includes(k)) }))
      .filter(g => g.factors.length > 0)
  })

  const profile = ref<{ description?: string; params?: any } | null>(null)
  const paramSchema = computed(() => profile.value?.params || null)
  const paramsState = ref<Record<string, any>>({})
  function onParamsChange(v: Record<string, any>) { paramsState.value = v }

  const btRange = ref<[Date, Date] | null>(null)
  const btSymbol = ref('000001')
  const btLoading = ref(false)
  const equityRef = ref<HTMLDivElement | null>(null)
  let equityChart: echarts.ECharts | null = null

  const metrics = ref({ annReturn: 0, maxDD: 0, sharpe: 0, ic: 0, ir: 0, winRate: 0 })

  async function loadGroups() {
    try {
      const data = await factorApi.listClassifications().catch(() => null)
      // 兼容结构：[{name, factors}] 或 {classifications:[{...}]}
      const list = Array.isArray(data) ? data : (data?.classifications || [])
      groups.value = list.map((g: any) => ({ name: g.name || g.class || g.category || '默认', factors: g.factors || g.items || [] }))
      if (!activeFactor.value && groups.value[0]?.factors?.[0]) {
        activeFactor.value = groups.value[0].factors[0]
        await loadProfile()
      }
    } catch (e) { console.error(e) }
  }

  async function loadProfile() {
    profile.value = null
    if (!activeFactor.value) return
    try {
      const data = await factorApi.profile(activeFactor.value).catch(() => null)
      profile.value = data || { description: `${activeFactor.value} 因子`, params: null }
    } catch (e) { console.error(e) }
  }

  function renderEquity(dates: string[], eq: number[]) {
    if (!equityRef.value) return
    if (!equityChart) equityChart = echarts.init(equityRef.value)
    equityChart.setOption({
      animation: false,
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: dates },
      yAxis: { type: 'value' },
      dataZoom: [{ type: 'inside' }, { type: 'slider' }],
      series: [{ type: 'line', data: eq, name: 'Equity', showSymbol: false }],
    })
  }

  // 新增方法
  function onSelectFactor(factorName: string) {
    activeFactor.value = factorName
    loadProfile()
  }

  async function runPreview() {
    if (!activeFactor.value) return
    btLoading.value = true
    try {
      // 模拟回测结果
      const days = 252
      const eq = []
      let v = 100
      for (let i = 0; i < days; i++) {
        const r = (Math.random() - 0.45) * 0.02
        v *= 1 + r
        eq.push(Number(v.toFixed(2)))
      }
      const dates = Array.from({ length: days }, (_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - days + i)
        return d.toISOString().slice(0, 10)
      })
      renderEquity(dates, eq)
      
      // 模拟指标
      metrics.value = {
        annReturn: Number((Math.random() * 50).toFixed(2)),
        maxDD: Number((Math.random() * 20).toFixed(2)),
        sharpe: Number((Math.random() * 2).toFixed(2)),
        ic: Number((Math.random() * 0.2 - 0.1).toFixed(3)),
        ir: Number((Math.random() * 1).toFixed(2)),
        winRate: Number((Math.random() * 100).toFixed(1))
      }
    } catch (e) {
      console.error(e)
    } finally {
      btLoading.value = false
    }
  }

  return {
    // refs
    keyword,
    groups,
    activeFactor,
    filteredGroups,
    profile,
    paramSchema,
    paramsState,
    btRange,
    btSymbol,
    btLoading,
    equityRef,
    metrics,

    // methods
    onParamsChange,
    loadGroups,
    loadProfile,
    renderEquity,
    onSelectFactor,
    runPreview
  }
}