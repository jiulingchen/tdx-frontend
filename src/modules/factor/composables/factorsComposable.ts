import {computed, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import * as echarts from 'echarts'
import {factorServiceApi as factorApi} from '@/modules/factor'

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
  const paramSchema = computed(() => profile.value?.params || {})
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
    } catch (error) {
      // Handle error silently
    }
  }

  async function loadProfile() {
    profile.value = null
    if (!activeFactor.value) return
    try {
      const data = await factorApi.profile(activeFactor.value).catch(() => null)
      profile.value = data || { description: `${activeFactor.value} 因子`, params: null }
    } catch (error) {
      // Handle error silently
    }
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

  function calcMetricsFromEquity(eq: number[]) {
    if (eq.length < 2) return { annReturn: 0, maxDD: 0, sharpe: 0, ic: 0, ir: 0, winRate: 0 }
    const rets = eq.slice(1).map((v, i) => {
      const prevValue = eq[i];
      if (prevValue === undefined) return 0; // 添加检查
      return (v / prevValue) - 1;
    }).filter((_, i) => eq[i] !== undefined); // 过滤掉无效值
    let peak = eq[0] || 0, maxDD = 0
    eq.forEach(v => { 
      if (v !== undefined) { // 添加检查
        peak = Math.max(peak, v)
        maxDD = Math.min(maxDD, (v / peak) - 1)
      }
    })
    if (rets.length === 0) return { annReturn: 0, maxDD: 0, sharpe: 0, ic: 0, ir: 0, winRate: 0 }
    const mean = rets.reduce((s, v) => s + v, 0) / rets.length
    const std = Math.sqrt(rets.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / (rets.length || 1))
    const sharpe = std > 0 ? (mean / std) * Math.sqrt(252) : 0
    const annReturn = Math.pow(1 + mean, Math.min(rets.length, 252)) - 1
    const winRate = (rets.filter(v => v > 0).length / rets.length) * 100
    // IC/IR 这里使用占位（实际应与目标收益或横截面收益相关计算）
    const ic = 0.05
    const ir = ic / 0.02
    return { annReturn: +(annReturn * 100).toFixed(2), maxDD: +(-maxDD * 100).toFixed(2), sharpe: +sharpe.toFixed(2), ic: +ic.toFixed(3), ir: +ir.toFixed(2), winRate: +winRate.toFixed(2) }
  }

  async function runPreview() {
    if (!activeFactor.value) return
    btLoading.value = true
    try {
      // 这里可对接后端回测接口；先做降级：基于随机收益生成演示净值曲线
      const days = 120
      const dates: string[] = []
      const eq: number[] = [1]
      let now = Date.now() - days * 86400000
      for (let i = 0; i < days; i++) {
        now += 86400000
        dates.push(new Date(now).toISOString().slice(0, 10))
        const r = (Math.random() - 0.45) / 100 // 约 0.55 胜率
        const lastValue = eq[eq.length - 1]
        if (lastValue !== undefined) { // 添加检查
          eq.push(lastValue * (1 + r))
        }
      }
      renderEquity(dates, eq)
      metrics.value = calcMetricsFromEquity(eq)
    } catch (error) {
      // Handle error silently
    } finally { 
      btLoading.value = false 
    }
  }

  function onSelectFactor(f: string) {
    activeFactor.value = f
  }

  watch(activeFactor, async () => {
    await loadProfile()
  })

  onMounted(async () => {
    await loadGroups()
  })

  onBeforeUnmount(() => {
    if (equityChart) { equityChart.dispose(); equityChart = null }
  })

  return {
    keyword,
    groups,
    activeFactor,
    filteredGroups,
    profile,
    paramSchema,
    paramsState,
    onParamsChange,
    btRange,
    btSymbol,
    btLoading,
    equityRef,
    metrics,
    loadGroups,
    loadProfile,
    renderEquity,
    calcMetricsFromEquity,
    runPreview,
    onSelectFactor
  }
}
