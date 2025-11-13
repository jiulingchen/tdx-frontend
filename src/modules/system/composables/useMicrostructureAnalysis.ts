/**
 * 微观结构分析服务组合式函数
 * 负责微观结构指标、深度分布、订单流、冲击成本等数据的管理
 */

import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'

export interface MicrostructureSummary {
  liquidityScore: number
  spreadBps: number
  depth10Levels: number
  orderImbalance: number
  avgImpactBps: number
  volatility: number
}

export interface DepthSnapshot {
  price: number
  bidVolume: number
  askVolume: number
}

export interface OrderFlowPoint {
  timestamp: string
  aggressiveBuy: number
  aggressiveSell: number
  passiveFill: number
}

export interface ImpactCurvePoint {
  notional: number
  costBps: number
}

export interface VenueLiquidity {
  venue: string
  spreadBps: number
  depth: number
  turnover: number
  score: number
}

export interface MicrostructureAlert {
  id: string
  timestamp: string
  symbol: string
  message: string
  severity: 'info' | 'warning' | 'danger'
}

export type SymbolOption = {
  label: string
  value: string
}

export type IntervalOption = '1m' | '5m' | '15m' | '60m'

export function useMicrostructureAnalysis() {
  const loading = ref(false)
  const error = ref<string | null>(null)

  const summary = ref<MicrostructureSummary | null>(null)
  const depth = ref<DepthSnapshot[]>([])
  const orderFlow = ref<OrderFlowPoint[]>([])
  const impactCurve = ref<ImpactCurvePoint[]>([])
  const venues = ref<VenueLiquidity[]>([])
  const alerts = ref<MicrostructureAlert[]>([])

  const lastUpdated = ref<string>('')

  const symbol = ref<string>('600519.SH')
  const interval = ref<IntervalOption>('5m')
  const autoRefresh = ref(false)
  const refreshInterval = ref(90)

  let timer: ReturnType<typeof setInterval> | null = null

  const symbolOptions = ref<SymbolOption[]>([
    { label: '贵州茅台 · 600519.SH', value: '600519.SH' },
    { label: '宁德时代 · 300750.SZ', value: '300750.SZ' },
    { label: '招商银行 · 600036.SH', value: '600036.SH' },
    { label: '阿里巴巴 · BABA.US', value: 'BABA.US' },
  ])

  const intervalOptions: Array<{ label: string; value: IntervalOption }> = [
    { label: '1 分钟', value: '1m' },
    { label: '5 分钟', value: '5m' },
    { label: '15 分钟', value: '15m' },
    { label: '60 分钟', value: '60m' },
  ]

  const imbalanceText = computed(() => {
    const imbalance = summary.value?.orderImbalance ?? 0
    if (imbalance > 0.1) return '买方主导'
    if (imbalance < -0.1) return '卖方主导'
    return '均衡'
  })

  const formattedDepth = computed(() => {
    return depth.value.slice(0, 10)
  })

  function buildFallbackData() {
    summary.value = {
      liquidityScore: 86,
      spreadBps: 4.2,
      depth10Levels: 22_500,
      orderImbalance: -0.08,
      avgImpactBps: 6.5,
      volatility: 0.92,
    }

    depth.value = [
      { price: 1875.2, bidVolume: 820, askVolume: 0 },
      { price: 1875.1, bidVolume: 960, askVolume: 0 },
      { price: 1875.0, bidVolume: 1280, askVolume: 0 },
      { price: 1874.9, bidVolume: 1650, askVolume: 0 },
      { price: 1874.8, bidVolume: 2010, askVolume: 0 },
      { price: 1875.3, bidVolume: 0, askVolume: 640 },
      { price: 1875.4, bidVolume: 0, askVolume: 880 },
      { price: 1875.5, bidVolume: 0, askVolume: 1180 },
      { price: 1875.6, bidVolume: 0, askVolume: 1460 },
      { price: 1875.7, bidVolume: 0, askVolume: 1820 },
    ]

    const now = Date.now()
    orderFlow.value = Array.from({ length: 30 }).map((_, idx) => {
      const ts = new Date(now - (29 - idx) * 1000 * 60).toISOString()
      return {
        timestamp: ts,
        aggressiveBuy: Math.round(420 + Math.sin(idx / 2.4) * 80 + Math.random() * 40),
        aggressiveSell: Math.round(460 + Math.cos(idx / 2.3) * 70 + Math.random() * 35),
        passiveFill: Math.round(380 + Math.sin(idx / 1.8) * 65 + Math.random() * 30),
      }
    })

    impactCurve.value = [
      { notional: 1, costBps: 2.2 },
      { notional: 3, costBps: 3.6 },
      { notional: 5, costBps: 4.9 },
      { notional: 8, costBps: 6.4 },
      { notional: 10, costBps: 7.5 },
      { notional: 15, costBps: 9.3 },
      { notional: 20, costBps: 11.8 },
    ]

    venues.value = [
      { venue: '上交所主板', spreadBps: 4.0, depth: 12_400, turnover: 8.6, score: 88 },
      { venue: '深交所主板', spreadBps: 4.6, depth: 11_200, turnover: 7.2, score: 84 },
      { venue: '沪深北交所集中竞价', spreadBps: 5.8, depth: 9_600, turnover: 5.1, score: 79 },
      { venue: '港交所主板', spreadBps: 6.5, depth: 8_400, turnover: 6.4, score: 81 },
    ]

    alerts.value = [
      {
        id: 'alert-ml-01',
        timestamp: new Date(now - 1000 * 60 * 2).toISOString(),
        symbol: symbol.value,
        message: '买单主动执行占比升至 62%，短期价格可能上行。',
        severity: 'warning',
      },
      {
        id: 'alert-ml-02',
        timestamp: new Date(now - 1000 * 60 * 6).toISOString(),
        symbol: symbol.value,
        message: '价差收窄至 3.9 bps，流动性短暂改善。',
        severity: 'info',
      },
      {
        id: 'alert-ml-03',
        timestamp: new Date(now - 1000 * 60 * 12).toISOString(),
        symbol: symbol.value,
        message: '交易冲击成本达到 9 bps，建议分批执行。',
        severity: 'danger',
      },
    ]

    lastUpdated.value = new Date().toISOString()
  }

  async function loadMicrostructureData() {
    loading.value = true
    error.value = null
    try {
      const response = await http.get('/api/system/factor-microstructure', {
        params: {
          symbol: symbol.value,
          interval: interval.value,
        },
      })

      const data = response?.data
      if (!data) {
        buildFallbackData()
        return
      }

      summary.value = data.summary ?? summary.value
      depth.value = Array.isArray(data.depth) ? data.depth : depth.value
      orderFlow.value = Array.isArray(data.order_flow) ? data.order_flow : orderFlow.value
      impactCurve.value = Array.isArray(data.impact_curve) ? data.impact_curve : impactCurve.value
      venues.value = Array.isArray(data.venues) ? data.venues : venues.value
      alerts.value = Array.isArray(data.alerts) ? data.alerts : alerts.value
      symbolOptions.value = Array.isArray(data.symbols) ? data.symbols : symbolOptions.value
      lastUpdated.value = data.last_updated ?? new Date().toISOString()

      if (!summary.value || depth.value.length === 0) {
        buildFallbackData()
      }
    } catch (err: any) {
      console.error('加载微观结构数据失败:', err)
      error.value = err?.message || '加载微观结构数据失败'
      ElMessage.error(error.value)
      buildFallbackData()
    } finally {
      loading.value = false
    }
  }

  function refresh() {
    return loadMicrostructureData()
  }

  function toggleAutoRefresh(value: boolean) {
    autoRefresh.value = value
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    if (value) {
      timer = setInterval(() => {
        loadMicrostructureData().catch(() => undefined)
      }, Math.max(30, refreshInterval.value) * 1000)
    }
  }

  function updateRefreshInterval(value: number) {
    refreshInterval.value = value
    if (autoRefresh.value) {
      toggleAutoRefresh(false)
      toggleAutoRefresh(true)
    }
  }

  function updateSymbol(value: string) {
    symbol.value = value
  }

  function updateInterval(value: IntervalOption) {
    interval.value = value
  }

  onMounted(() => {
    loadMicrostructureData()
  })

  onBeforeUnmount(() => {
    if (timer) {
      clearInterval(timer)
    }
  })

  watch(symbol, () => {
    loadMicrostructureData().catch(() => undefined)
  })

  watch(interval, () => {
    loadMicrostructureData().catch(() => undefined)
  })

  return {
    loading,
    error,
    summary,
    depth,
    orderFlow,
    impactCurve,
    venues,
    alerts,
    lastUpdated,
    symbol,
    symbolOptions,
    interval,
    intervalOptions,
    autoRefresh,
    refreshInterval,
    formattedDepth,
    imbalanceText,
    refresh,
    toggleAutoRefresh,
    updateRefreshInterval,
    updateSymbol,
    updateInterval,
  }
}
