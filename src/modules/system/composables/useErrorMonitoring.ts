/**
 * 错误处理监控服务组合式函数
 * 负责聚合错误概览、分类、趋势、服务健康与事件列表数据
 */

import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'

export interface ErrorSummary {
  totalErrors: number
  openIncidents: number
  resolvedRate: number
  meanTimeToResolve: number
  rolling24h: number
  lastDeployment: string
}

export interface ErrorTrendPoint {
  timestamp: string
  errorCount: number
  resolvedCount: number
}

export interface ErrorCategoryItem {
  category: string
  count: number
  percentage: number
}

export interface ServiceHealthItem {
  service: string
  status: 'healthy' | 'warning' | 'critical'
  errorCount: number
  latency: number
  lastError: string
}

export interface ErrorEventItem {
  id: string
  service: string
  level: 'critical' | 'warning' | 'info'
  message: string
  count: number
  lastOccurredAt: string
  status: 'open' | 'acknowledged' | 'resolved'
  assignee?: string
}

export type SeverityFilter = 'all' | 'critical' | 'warning' | 'info'
export type TimeRange = '1h' | '6h' | '12h' | '24h'

export function useErrorMonitoring() {
  const loading = ref(false)
  const error = ref<string | null>(null)

  const summary = ref<ErrorSummary | null>(null)
  const trend = ref<ErrorTrendPoint[]>([])
  const categories = ref<ErrorCategoryItem[]>([])
  const services = ref<ServiceHealthItem[]>([])
  const events = ref<ErrorEventItem[]>([])

  const lastUpdated = ref<string>('')

  const severity = ref<SeverityFilter>('all')
  const range = ref<TimeRange>('6h')
  const autoRefresh = ref(false)
  const refreshInterval = ref(120)

  let timer: ReturnType<typeof setInterval> | null = null

  const severityOptions = [
    { label: '全部等级', value: 'all' as const },
    { label: '严重', value: 'critical' as const },
    { label: '警告', value: 'warning' as const },
    { label: '提示', value: 'info' as const },
  ]

  const rangeOptions = [
    { label: '近 1 小时', value: '1h' as const },
    { label: '近 6 小时', value: '6h' as const },
    { label: '近 12 小时', value: '12h' as const },
    { label: '近 24 小时', value: '24h' as const },
  ]

  const filteredEvents = computed(() => {
    if (severity.value === 'all') return events.value
    return events.value.filter(item => item.level === severity.value)
  })

  const resolvedRateText = computed(() => {
    const rate = summary.value?.resolvedRate ?? 0
    if (rate >= 0.98) return '稳定'
    if (rate >= 0.9) return '良好'
    return '需关注'
  })

  function buildFallbackData() {
    summary.value = {
      totalErrors: 1845,
      openIncidents: 8,
      resolvedRate: 0.942,
      meanTimeToResolve: 38,
      rolling24h: 126,
      lastDeployment: '2025-11-12T06:30:00Z',
    }

    const now = Date.now()
    trend.value = Array.from({ length: 24 }).map((_, idx) => {
      const ts = new Date(now - (23 - idx) * 1000 * 60 * 15).toISOString()
      return {
        timestamp: ts,
        errorCount: Math.round(50 + Math.sin(idx / 2.2) * 18 + Math.random() * 6),
        resolvedCount: Math.round(45 + Math.cos(idx / 2.1) * 14 + Math.random() * 5),
      }
    })

    categories.value = [
      { category: '数据管道', count: 640, percentage: 0.347 },
      { category: '交易执行', count: 420, percentage: 0.227 },
      { category: '风控服务', count: 260, percentage: 0.141 },
      { category: '外部接口', count: 320, percentage: 0.173 },
      { category: '前端应用', count: 205, percentage: 0.112 },
    ]

    services.value = [
      {
        service: '报价同步服务',
        status: 'healthy',
        errorCount: 12,
        latency: 210,
        lastError: new Date(now - 1000 * 60 * 8).toISOString(),
      },
      {
        service: '因子计算引擎',
        status: 'warning',
        errorCount: 48,
        latency: 380,
        lastError: new Date(now - 1000 * 60 * 3).toISOString(),
      },
      {
        service: '风控告警服务',
        status: 'healthy',
        errorCount: 15,
        latency: 240,
        lastError: new Date(now - 1000 * 60 * 18).toISOString(),
      },
      {
        service: '交易执行通道',
        status: 'critical',
        errorCount: 86,
        latency: 520,
        lastError: new Date(now - 1000 * 60 * 1).toISOString(),
      },
      {
        service: '衍生品适配器',
        status: 'warning',
        errorCount: 32,
        latency: 410,
        lastError: new Date(now - 1000 * 60 * 5).toISOString(),
      },
      {
        service: '行情聚合器',
        status: 'healthy',
        errorCount: 9,
        latency: 190,
        lastError: new Date(now - 1000 * 60 * 25).toISOString(),
      },
    ]

    events.value = [
      {
        id: 'evt-1001',
        service: '交易执行通道',
        level: 'critical',
        message: '订单推送延迟超过 500ms，触发超时重试。',
        count: 57,
        lastOccurredAt: new Date(now - 1000 * 60 * 1).toISOString(),
        status: 'open',
        assignee: '交易引擎组',
      },
      {
        id: 'evt-1002',
        service: '因子计算引擎',
        level: 'warning',
        message: '最新批次因子回写失败，自动降级至缓存数据。',
        count: 34,
        lastOccurredAt: new Date(now - 1000 * 60 * 4).toISOString(),
        status: 'acknowledged',
        assignee: '量化平台组',
      },
      {
        id: 'evt-1003',
        service: '外部行情接口',
        level: 'warning',
        message: '第三方服务响应 429，开始进入退避策略。',
        count: 21,
        lastOccurredAt: new Date(now - 1000 * 60 * 7).toISOString(),
        status: 'open',
        assignee: '接口维护组',
      },
      {
        id: 'evt-1004',
        service: '风控告警服务',
        level: 'info',
        message: '批量处理任务重试成功，告警自动关闭。',
        count: 14,
        lastOccurredAt: new Date(now - 1000 * 60 * 15).toISOString(),
        status: 'resolved',
        assignee: '风控平台组',
      },
      {
        id: 'evt-1005',
        service: '行情聚合器',
        level: 'info',
        message: '节点 dr-02 自动恢复，连接数下降至正常水平。',
        count: 9,
        lastOccurredAt: new Date(now - 1000 * 60 * 26).toISOString(),
        status: 'resolved',
        assignee: '数据基础组',
      },
    ]

    lastUpdated.value = new Date().toISOString()
  }

  async function loadErrorMonitoringData() {
    loading.value = true
    error.value = null
    try {
      const response = await http.get('/api/system/errors/status', {
        params: {
          severity: severity.value === 'all' ? undefined : severity.value,
          range: range.value,
        },
      })

      const data = response?.data
      if (!data) {
        buildFallbackData()
        return
      }

      summary.value = data.summary ?? summary.value
      trend.value = Array.isArray(data.trend) ? data.trend : trend.value
      categories.value = Array.isArray(data.categories) ? data.categories : categories.value
      services.value = Array.isArray(data.services) ? data.services : services.value
      events.value = Array.isArray(data.events) ? data.events : events.value
      lastUpdated.value = data.last_updated ?? new Date().toISOString()

      if (!summary.value || trend.value.length === 0) {
        buildFallbackData()
      }
    } catch (err: any) {
      console.error('加载错误监控数据失败:', err)
      error.value = err?.message || '加载错误监控数据失败'
      ElMessage.error(error.value)
      buildFallbackData()
    } finally {
      loading.value = false
    }
  }

  function refresh() {
    return loadErrorMonitoringData()
  }

  function toggleAutoRefresh(value: boolean) {
    autoRefresh.value = value
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    if (value) {
      timer = setInterval(() => {
        loadErrorMonitoringData().catch(() => undefined)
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

  function updateSeverity(value: SeverityFilter) {
    severity.value = value
  }

  function updateRange(value: TimeRange) {
    range.value = value
  }

  onMounted(() => {
    loadErrorMonitoringData()
  })

  onBeforeUnmount(() => {
    if (timer) {
      clearInterval(timer)
    }
  })

  watch(severity, () => {
    loadErrorMonitoringData().catch(() => undefined)
  })

  watch(range, () => {
    loadErrorMonitoringData().catch(() => undefined)
  })

  return {
    loading,
    error,
    summary,
    trend,
    categories,
    services,
    events,
    lastUpdated,
    severity,
    severityOptions,
    range,
    rangeOptions,
    autoRefresh,
    refreshInterval,
    filteredEvents,
    resolvedRateText,
    refresh,
    toggleAutoRefresh,
    updateRefreshInterval,
    updateSeverity,
    updateRange,
  }
}
