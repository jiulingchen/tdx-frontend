<template>
  <div class="dashboard-tab">
    <div class="overview">
      <DataIntegrityOverview
        :integrity="integrity"
        :missing-rate="missingRate"
        :duplicate-rate="duplicateRate"
      />
      <LogStatsCard :log-stats="logStats" />
    </div>

    <div class="charts">
      <DataQualityTrendChart :data="dataQuality" />
      <ErrorTrendChart :data="errorTrend" />
      <ErrorSourceChart :logs="logs" />
      <SystemMetricsChart :data="systemMetrics" />
    </div>

    <div class="tables">
      <MarketStatusCard
        :data="marketStatus"
        :loading="loading"
        @refresh="handleRefresh"
      />
      <DataQualityDetailCard
        :data="dataQualityDetail"
        :loading="loading"
        :error="error"
        @query="handleDataQualityQuery"
        @refresh="handleRefresh"
      />
      <DataStatisticsDetailCard
        :data="dataStatisticsDetail"
        :loading="loading"
        :error="error"
        @query="handleDataStatisticsQuery"
        @refresh="handleRefresh"
      />
      <RecentLogsTable :logs="logs" />
      <SystemMetricsDetailCard :data="systemMetricsDetail" :loading="loading" />
      <SystemMetricsTable :data="systemMetrics" />
      <DataQualityTable :data="dataQuality" />
      <TradingCalendarCard
        :calendar-data="tradingCalendarData"
        :trading-days="tradingCalendar"
        :selected-year="selectedYear"
        @update:selected-year="handleYearUpdate"
        @year-change="handleYearChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import DataIntegrityOverview from './DataIntegrityOverview.vue'
import LogStatsCard from './LogStatsCard.vue'
import DataQualityTrendChart from './DataQualityTrendChart.vue'
import ErrorTrendChart from './ErrorTrendChart.vue'
import ErrorSourceChart from './ErrorSourceChart.vue'
import SystemMetricsChart from './SystemMetricsChart.vue'
import MarketStatusCard from './MarketStatusCard.vue'
import DataQualityDetailCard from './DataQualityDetailCard.vue'
import DataStatisticsDetailCard from './DataStatisticsDetailCard.vue'
import RecentLogsTable from './RecentLogsTable.vue'
import SystemMetricsDetailCard from './SystemMetricsDetailCard.vue'
import SystemMetricsTable from './SystemMetricsTable.vue'
import DataQualityTable from './DataQualityTable.vue'
import TradingCalendarCard from './TradingCalendarCard.vue'

// 从统一类型定义导入，避免重复定义
import type {
  IntegrityMetric,
  LogItem,
  DataQuality,
  ErrorTrendItem,
  SystemMetric,
  SystemMetricsDetail,
  TradingCalendarData,
  TradingDay,
  MarketStatus,
  DataQualityDetail,
  DataStatisticsDetail
} from '@/modules/toolbox'

const props = withDefaults(defineProps<{
  integrity: IntegrityMetric[]
  missingRate: number
  duplicateRate: number
  logStats: {
    INFO: number
    WARN: number
    ERROR: number
  }
  logs: LogItem[]
  dataQuality: DataQuality[]
  errorTrend: ErrorTrendItem[]
  systemMetrics: SystemMetric[]
  systemMetricsDetail?: SystemMetricsDetail | null
  marketStatus?: MarketStatus | null
  dataQualityDetail?: DataQualityDetail | null
  dataStatisticsDetail?: DataStatisticsDetail | null
  tradingCalendarData?: TradingCalendarData | null
  tradingCalendar: TradingDay[]
  selectedYear: string
  loading?: boolean
  error?: string | null
}>(), {
  systemMetricsDetail: null,
  marketStatus: null,
  dataQualityDetail: null,
  dataStatisticsDetail: null,
  tradingCalendarData: null,
  loading: false,
  error: null
})

const emit = defineEmits<{
  'update:selectedYear': [value: string]
  'year-change': [year: number]
  'refresh': []
  'data-quality-query': [params: { symbol: string; market: string; category: string; limit: number }]
  'data-statistics-query': [params: { symbol: string; market: string; category: string; limit: number }]
}>()

const handleYearUpdate = (value: string) => {
  emit('update:selectedYear', value)
}

const handleYearChange = (year: number) => {
  emit('year-change', year)
}

const handleRefresh = () => {
  emit('refresh')
}

const handleDataQualityQuery = (params: { symbol: string; market: string; category: string; limit: number }) => {
  emit('data-quality-query', params)
}

const handleDataStatisticsQuery = (params: { symbol: string; market: string; category: string; limit: number }) => {
  emit('data-statistics-query', params)
}
</script>

