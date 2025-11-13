/**
 * 实时流式计算服务组合式函数
 * 提供流任务、主题与吞吐指标的统一管理与回退数据
 */

import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage } from 'element-plus'
import http from '@/api/http'

export interface StreamingSummary {
  pipelines: number
  activePipelines: number
  messagesPerSecond: number
  averageLatencyMs: number
  backlogMessages: number
  windowDuration: string
  checkpointLagSec: number
}

export interface StreamingPipeline {
  id: string
  name: string
  status: 'running' | 'degraded' | 'paused' | 'failed'
  throughput: number
  latencyMs: number
  lagMessages: number
  window: string
  operators: number
  lastCheckpoint: string
}

export interface StreamingTopic {
  name: string
  partitions: number
  retentionHours: number
  messagesPerSecond: number
  consumers: number
  lag: number
  pipelineId?: string
}

export interface StreamingAlert {
  id: string
  timestamp: string
  level: 'info' | 'warning' | 'danger'
  component: string
  message: string
}

export interface ThroughputPoint {
  timestamp: string
  ingestRate: number
  processRate: number
}

export type WindowOption = '1m' | '5m' | '15m' | '1h' | '6h'

export function useStreamingService() {
  const loading = ref(false)
  const error = ref<string | null>(null)

  const summary = ref<StreamingSummary | null>(null)
  const pipelines = ref<StreamingPipeline[]>([])
  const topics = ref<StreamingTopic[]>([])
  const alerts = ref<StreamingAlert[]>([])
  const throughputSeries = ref<ThroughputPoint[]>([])

  const lastUpdated = ref<string>('')

  const timeWindow = ref<WindowOption>('5m')
  const autoRefresh = ref(false)
  const refreshInterval = ref(60)
  const selectedPipeline = ref<string>('all')

  let timer: ReturnType<typeof setInterval> | null = null

  const windowOptions: Array<{ label: string; value: WindowOption }> = [
    { label: '近 1 分钟', value: '1m' },
    { label: '近 5 分钟', value: '5m' },
    { label: '近 15 分钟', value: '15m' },
    { label: '近 1 小时', value: '1h' },
    { label: '近 6 小时', value: '6h' },
  ]

  const pipelineOptions = computed(() => {
    return [{ label: '全部管道', value: 'all' }, ...pipelines.value.map(p => ({ label: p.name, value: p.id }))]
  })

  const activeAlerts = computed(() => alerts.value.slice(0, 12))

  const filteredTopics = computed(() => {
    if (selectedPipeline.value === 'all') return topics.value
    return topics.value.filter(topic => topic.pipelineId === selectedPipeline.value)
  })

  const pipelineSummary = computed(() => {
    const total = pipelines.value.length
    const running = pipelines.value.filter(p => p.status === 'running').length
    const degraded = pipelines.value.filter(p => p.status === 'degraded').length

    return {
      total,
      running,
      degraded,
    }
  })

  function buildFallbackData() {
    summary.value = {
      pipelines: 6,
      activePipelines: 5,
      messagesPerSecond: 185_000,
      averageLatencyMs: 420,
      backlogMessages: 12_500,
      windowDuration: '5 分钟',
      checkpointLagSec: 18,
    }

    pipelines.value = [
      {
        id: 'pipe-orderbook',
        name: '订单簿实时聚合',
        status: 'running',
        throughput: 62_000,
        latencyMs: 210,
        lagMessages: 1_200,
        window: '5 秒滑动窗口',
        operators: 14,
        lastCheckpoint: '2025-11-12T08:12:24Z',
      },
      {
        id: 'pipe-tick',
        name: '成交逐笔归并',
        status: 'running',
        throughput: 48_500,
        latencyMs: 380,
        lagMessages: 2_050,
        window: '2 秒滚动窗口',
        operators: 12,
        lastCheckpoint: '2025-11-12T08:13:02Z',
      },
      {
        id: 'pipe-factor-alpha',
        name: '因子信号即时计算',
        status: 'degraded',
        throughput: 32_200,
        latencyMs: 690,
        lagMessages: 4_700,
        window: '10 秒滚动窗口',
        operators: 18,
        lastCheckpoint: '2025-11-12T08:11:33Z',
      },
      {
        id: 'pipe-risk',
        name: '风险指标快速更新',
        status: 'running',
        throughput: 21_000,
        latencyMs: 320,
        lagMessages: 1_050,
        window: '15 秒滑动窗口',
        operators: 9,
        lastCheckpoint: '2025-11-12T08:12:58Z',
      },
      {
        id: 'pipe-monitor',
        name: '监控事件流',
        status: 'running',
        throughput: 15_600,
        latencyMs: 260,
        lagMessages: 600,
        window: '5 秒滚动窗口',
        operators: 7,
        lastCheckpoint: '2025-11-12T08:13:20Z',
      },
      {
        id: 'pipe-backtest',
        name: '历史重放引擎',
        status: 'paused',
        throughput: 0,
        latencyMs: 0,
        lagMessages: 0,
        window: '暂停',
        operators: 0,
        lastCheckpoint: '2025-11-11T16:00:00Z',
      },
    ]

    topics.value = [
      { name: 'market.ticks', partitions: 24, retentionHours: 4, messagesPerSecond: 55_000, consumers: 8, lag: 1_500, pipelineId: 'pipe-tick' },
      { name: 'market.orderbook', partitions: 24, retentionHours: 4, messagesPerSecond: 62_000, consumers: 10, lag: 1_050, pipelineId: 'pipe-orderbook' },
      { name: 'factors.alpha.signal', partitions: 16, retentionHours: 12, messagesPerSecond: 38_000, consumers: 5, lag: 3_200, pipelineId: 'pipe-factor-alpha' },
      { name: 'risk.metrics.snapshot', partitions: 12, retentionHours: 24, messagesPerSecond: 19_000, consumers: 6, lag: 820, pipelineId: 'pipe-risk' },
      { name: 'monitor.events', partitions: 8, retentionHours: 48, messagesPerSecond: 12_500, consumers: 4, lag: 260, pipelineId: 'pipe-monitor' },
      { name: 'analytics.backtest.replay', partitions: 6, retentionHours: 72, messagesPerSecond: 600, consumers: 2, lag: 0, pipelineId: 'pipe-backtest' },
    ]

    alerts.value = [
      {
        id: 'alert-001',
        timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
        level: 'warning',
        component: '因子信号即时计算',
        message: '窗口处理延迟升高到 680ms，请关注算子负载。',
      },
      {
        id: 'alert-002',
        timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        level: 'info',
        component: '订单簿实时聚合',
        message: '完成状态一致性检查，Checkpoint 延迟 16 秒。',
      },
      {
        id: 'alert-003',
        timestamp: new Date(Date.now() - 1000 * 60 * 9).toISOString(),
        level: 'danger',
        component: '因子信号即时计算',
        message: '任务并行度不足导致滞留 4,700 条消息，需要扩容。',
      },
      {
        id: 'alert-004',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        level: 'info',
        component: '监控事件流',
        message: '新订阅者 monitor-service 已上线。',
      },
    ]

    const now = Date.now()
    throughputSeries.value = Array.from({ length: 20 }).map((_, index) => {
      const ts = new Date(now - (19 - index) * 1000 * 30).toISOString()
      const ingestBase = 180_000 + Math.sin(index / 2) * 12_000
      const processBase = 170_000 + Math.cos(index / 2.2) * 10_500
      return {
        timestamp: ts,
        ingestRate: Math.round(ingestBase),
        processRate: Math.round(processBase),
      }
    })

    lastUpdated.value = new Date().toISOString()
  }

  async function loadStreamingData() {
    loading.value = true
    error.value = null
    try {
      const response = await http.get('/api/streaming/status', {
        params: {
          window: timeWindow.value,
          pipeline: selectedPipeline.value !== 'all' ? selectedPipeline.value : undefined,
        },
      })

      const data = response?.data
      if (!data) {
        buildFallbackData()
        return
      }

      summary.value = data.summary ?? summary.value
      pipelines.value = Array.isArray(data.pipelines) ? data.pipelines : pipelines.value
      topics.value = Array.isArray(data.topics) ? data.topics : topics.value
      alerts.value = Array.isArray(data.alerts) ? data.alerts : alerts.value
      throughputSeries.value = Array.isArray(data.throughput_series) ? data.throughput_series : throughputSeries.value
      lastUpdated.value = data.last_updated ?? new Date().toISOString()

      if (!summary.value || pipelines.value.length === 0) {
        buildFallbackData()
      }
    } catch (err: any) {
      console.error('加载实时流式计算数据失败:', err)
      error.value = err?.message || '加载实时流式计算数据失败'
      ElMessage.error(error.value)
      buildFallbackData()
    } finally {
      loading.value = false
    }
  }

  function refresh() {
    return loadStreamingData()
  }

  function toggleAutoRefresh(value: boolean) {
    autoRefresh.value = value
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    if (value) {
      timer = setInterval(() => {
        loadStreamingData().catch(() => undefined)
      }, Math.max(15, refreshInterval.value) * 1000)
    }
  }

  function updateRefreshInterval(value: number) {
    refreshInterval.value = value
    if (autoRefresh.value) {
      toggleAutoRefresh(false)
      toggleAutoRefresh(true)
    }
  }

  function updateWindow(value: WindowOption) {
    timeWindow.value = value
  }

  function updatePipeline(value: string) {
    selectedPipeline.value = value
  }

  onMounted(() => {
    loadStreamingData()
  })

  onBeforeUnmount(() => {
    if (timer) {
      clearInterval(timer)
    }
  })

  watch(timeWindow, () => {
    loadStreamingData().catch(() => undefined)
  })

  watch(selectedPipeline, () => {
    loadStreamingData().catch(() => undefined)
  })

  return {
    loading,
    error,
    summary,
    pipelines,
    topics,
    alerts,
    throughputSeries,
    lastUpdated,
    timeWindow,
    windowOptions,
    pipelineOptions,
    selectedPipeline,
    autoRefresh,
    refreshInterval,
    filteredTopics,
    activeAlerts,
    pipelineSummary,
    refresh,
    toggleAutoRefresh,
    updateRefreshInterval,
    updateWindow,
    updatePipeline,
  }
}
