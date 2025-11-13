/**
 * 多市场适配器服务组合式函数
 * 管理各市场接入状态、延迟指标、数据覆盖率与同步情况
 */

import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'

export interface MarketEndpoint {
  market: string
  region: string
  status: 'online' | 'degraded' | 'offline'
  latencyMs: number
  throughput: number
  coverage: number
  lastSync: string
  adapters: Array<{
    name: string
    protocol: string
    status: 'ready' | 'syncing' | 'error'
    lagSeconds: number
  }>
}

export interface SyncTask {
  id: string
  market: string
  type: 'full' | 'incremental' | 'validation'
  status: 'running' | 'pending' | 'completed' | 'failed'
  progress: number
  startedAt: string
}

export interface IntegrationMetric {
  timestamp: string
  successRate: number
  averageLatency: number
  errorRate: number
  throughput: number
}

export interface AdapterSummary {
  activeMarkets: number
  totalMarkets: number
  averageLatency: number
  overallCoverage: number
  activeTasks: number
  successRate: number
}

export type MarketFilter = 'all' | 'asia' | 'americas' | 'europe'
export type ViewMode = 'table' | 'cards'

export function useMultiMarketAdapter() {
  const loading = ref(false)
  const error = ref<string | null>(null)

  const summary = ref<AdapterSummary | null>(null)
  const markets = ref<MarketEndpoint[]>([])
  const syncTasks = ref<SyncTask[]>([])
  const metrics = ref<IntegrationMetric[]>([])

  const lastUpdated = ref<string>('')

  const marketFilter = ref<MarketFilter>('all')
  const viewMode = ref<ViewMode>('cards')
  const autoRefresh = ref(false)
  const refreshInterval = ref(90)

  let timer: ReturnType<typeof setInterval> | null = null

  const filterOptions = [
    { label: '全部市场', value: 'all' as const },
    { label: '亚太市场', value: 'asia' as const },
    { label: '美洲市场', value: 'americas' as const },
    { label: '欧洲市场', value: 'europe' as const },
  ]

  const viewOptions = [
    { label: '卡片视图', value: 'cards' as const },
    { label: '表格视图', value: 'table' as const },
  ]

  const filteredMarkets = computed(() => {
    if (marketFilter.value === 'all') return markets.value
    return markets.value.filter(market => {
      if (marketFilter.value === 'asia') return market.region === 'Asia'
      if (marketFilter.value === 'americas') return market.region === 'Americas'
      if (marketFilter.value === 'europe') return market.region === 'Europe'
      return true
    })
  })

  const marketHealth = computed(() => {
    const total = markets.value.length
    const online = markets.value.filter(m => m.status === 'online').length
    const degraded = markets.value.filter(m => m.status === 'degraded').length
    const offline = markets.value.filter(m => m.status === 'offline').length
    return { total, online, degraded, offline }
  })

  const activeTasks = computed(() => syncTasks.value.filter(task => task.status === 'running').length)

  function buildFallbackData() {
    summary.value = {
      activeMarkets: 11,
      totalMarkets: 14,
      averageLatency: 320,
      overallCoverage: 0.93,
      activeTasks: 3,
      successRate: 0.985,
    }

    markets.value = [
      {
        market: '上交所 A 股',
        region: 'Asia',
        status: 'online',
        latencyMs: 180,
        throughput: 68_000,
        coverage: 0.98,
        lastSync: '2025-11-12T08:20:15Z',
        adapters: [
          { name: '行情适配器 v3', protocol: 'FAST', status: 'ready', lagSeconds: 1.4 },
          { name: '成交回报通道', protocol: 'FIX', status: 'ready', lagSeconds: 0.9 },
        ],
      },
      {
        market: '深交所 主板',
        region: 'Asia',
        status: 'online',
        latencyMs: 192,
        throughput: 61_000,
        coverage: 0.97,
        lastSync: '2025-11-12T08:21:02Z',
        adapters: [
          { name: '逐笔行情适配器', protocol: 'FAST', status: 'ready', lagSeconds: 1.6 },
          { name: '撮合回报', protocol: 'FAST', status: 'syncing', lagSeconds: 3.2 },
        ],
      },
      {
        market: '香港交易所',
        region: 'Asia',
        status: 'degraded',
        latencyMs: 420,
        throughput: 34_500,
        coverage: 0.89,
        lastSync: '2025-11-12T08:18:33Z',
        adapters: [
          { name: 'L2 全量', protocol: 'OUCH', status: 'syncing', lagSeconds: 6.8 },
          { name: '衍生品行情', protocol: 'FAST', status: 'ready', lagSeconds: 2.1 },
        ],
      },
      {
        market: '纳斯达克',
        region: 'Americas',
        status: 'online',
        latencyMs: 310,
        throughput: 75_500,
        coverage: 0.95,
        lastSync: '2025-11-12T08:19:27Z',
        adapters: [
          { name: 'US Equities Direct', protocol: 'ITCH', status: 'ready', lagSeconds: 1.9 },
          { name: 'Options Feed', protocol: 'OUCH', status: 'ready', lagSeconds: 3.4 },
        ],
      },
      {
        market: '纽交所',
        region: 'Americas',
        status: 'online',
        latencyMs: 298,
        throughput: 54_200,
        coverage: 0.92,
        lastSync: '2025-11-12T08:20:42Z',
        adapters: [
          { name: 'Level2 Feed', protocol: 'OPS', status: 'ready', lagSeconds: 2.5 },
          { name: 'Auction Events', protocol: 'FIX', status: 'ready', lagSeconds: 2.9 },
        ],
      },
      {
        market: '伦敦证券交易所',
        region: 'Europe',
        status: 'online',
        latencyMs: 360,
        throughput: 43_800,
        coverage: 0.91,
        lastSync: '2025-11-12T08:17:53Z',
        adapters: [
          { name: 'SETS Feed', protocol: 'FIX', status: 'ready', lagSeconds: 2.8 },
          { name: 'ETF 专线', protocol: 'FAST', status: 'syncing', lagSeconds: 4.6 },
        ],
      },
      {
        market: '法兰克福交易所',
        region: 'Europe',
        status: 'online',
        latencyMs: 340,
        throughput: 32_100,
        coverage: 0.9,
        lastSync: '2025-11-12T08:16:11Z',
        adapters: [
          { name: 'Xetra Feed', protocol: 'FAST', status: 'ready', lagSeconds: 3.1 },
        ],
      },
      {
        market: '新加坡交易所',
        region: 'Asia',
        status: 'online',
        latencyMs: 268,
        throughput: 26_700,
        coverage: 0.93,
        lastSync: '2025-11-12T08:19:55Z',
        adapters: [
          { name: 'SGX Securities', protocol: 'ITCH', status: 'ready', lagSeconds: 2.2 },
        ],
      },
      {
        market: '印度国家证券交易所',
        region: 'Asia',
        status: 'degraded',
        latencyMs: 480,
        throughput: 41_200,
        coverage: 0.84,
        lastSync: '2025-11-12T08:15:42Z',
        adapters: [
          { name: 'NSE Equities', protocol: 'FAST', status: 'syncing', lagSeconds: 8.4 },
        ],
      },
      {
        market: '澳大利亚证券交易所',
        region: 'Asia',
        status: 'online',
        latencyMs: 355,
        throughput: 24_600,
        coverage: 0.9,
        lastSync: '2025-11-12T08:18:05Z',
        adapters: [
          { name: 'ASX Trade Feed', protocol: 'ITCH', status: 'ready', lagSeconds: 3.6 },
        ],
      },
      {
        market: '多伦多证券交易所',
        region: 'Americas',
        status: 'online',
        latencyMs: 330,
        throughput: 29_500,
        coverage: 0.9,
        lastSync: '2025-11-12T08:18:33Z',
        adapters: [
          { name: 'TSX Level2', protocol: 'FIX', status: 'ready', lagSeconds: 3.0 },
        ],
      },
      {
        market: '意大利证券交易所',
        region: 'Europe',
        status: 'offline',
        latencyMs: 0,
        throughput: 0,
        coverage: 0,
        lastSync: '2025-11-12T07:55:00Z',
        adapters: [
          { name: 'MTA Feed', protocol: 'FAST', status: 'error', lagSeconds: 0 },
        ],
      },
      {
        market: '巴西 B3 交易所',
        region: 'Americas',
        status: 'degraded',
        latencyMs: 520,
        throughput: 37_400,
        coverage: 0.88,
        lastSync: '2025-11-12T08:14:21Z',
        adapters: [
          { name: 'B3 Equities', protocol: 'ITCH', status: 'syncing', lagSeconds: 9.1 },
        ],
      },
    ]

    syncTasks.value = [
      {
        id: 'task-hk-l2',
        market: '香港交易所',
        type: 'incremental',
        status: 'running',
        progress: 64,
        startedAt: '2025-11-12T07:58:11Z',
      },
      {
        id: 'task-nse-sync',
        market: '印度国家证券交易所',
        type: 'validation',
        status: 'pending',
        progress: 12,
        startedAt: '2025-11-12T07:45:03Z',
      },
      {
        id: 'task-b3-retry',
        market: '巴西 B3 交易所',
        type: 'incremental',
        status: 'running',
        progress: 48,
        startedAt: '2025-11-12T08:02:26Z',
      },
      {
        id: 'task-italy-full',
        market: '意大利证券交易所',
        type: 'full',
        status: 'failed',
        progress: 17,
        startedAt: '2025-11-12T06:40:00Z',
      },
    ]

    const now = Date.now()
    metrics.value = Array.from({ length: 20 }).map((_, idx) => {
      const time = new Date(now - (19 - idx) * 1000 * 60).toISOString()
      return {
        timestamp: time,
        successRate: 0.97 + Math.sin(idx / 3) * 0.015,
        averageLatency: 350 + Math.sin(idx / 2.5) * 40,
        errorRate: 0.012 + Math.cos(idx / 2.3) * 0.004,
        throughput: 360_000 + Math.sin(idx / 1.8) * 25_000,
      }
    })

    lastUpdated.value = new Date().toISOString()
  }

  async function loadMultiMarketData() {
    loading.value = true
    error.value = null
    try {
      const response = await http.get('/api/system/multi-market/status', {
        params: {
          region: marketFilter.value === 'all' ? undefined : marketFilter.value,
        },
      })

      const data = response?.data
      if (!data) {
        buildFallbackData()
        return
      }

      summary.value = data.summary ?? summary.value
      markets.value = Array.isArray(data.markets) ? data.markets : markets.value
      syncTasks.value = Array.isArray(data.sync_tasks) ? data.sync_tasks : syncTasks.value
      metrics.value = Array.isArray(data.metrics) ? data.metrics : metrics.value
      lastUpdated.value = data.last_updated ?? new Date().toISOString()

      if (!summary.value || markets.value.length === 0) {
        buildFallbackData()
      }
    } catch (err: any) {
      console.error('加载多市场适配器数据失败:', err)
      error.value = err?.message || '加载多市场适配器数据失败'
      ElMessage.error(error.value)
      buildFallbackData()
    } finally {
      loading.value = false
    }
  }

  function refresh() {
    return loadMultiMarketData()
  }

  function toggleAutoRefresh(value: boolean) {
    autoRefresh.value = value
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    if (value) {
      timer = setInterval(() => {
        loadMultiMarketData().catch(() => undefined)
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

  function updateFilter(value: MarketFilter) {
    marketFilter.value = value
  }

  function updateViewMode(value: ViewMode) {
    viewMode.value = value
  }

  onMounted(() => {
    loadMultiMarketData()
  })

  onBeforeUnmount(() => {
    if (timer) {
      clearInterval(timer)
    }
  })

  watch(marketFilter, () => {
    loadMultiMarketData().catch(() => undefined)
  })

  return {
    loading,
    error,
    summary,
    markets,
    syncTasks,
    metrics,
    lastUpdated,
    marketFilter,
    filterOptions,
    viewMode,
    viewOptions,
    autoRefresh,
    refreshInterval,
    filteredMarkets,
    marketHealth,
    activeTasks,
    refresh,
    toggleAutoRefresh,
    updateRefreshInterval,
    updateFilter,
    updateViewMode,
  }
}
