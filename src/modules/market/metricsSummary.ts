export interface MetricsSummaryProps {
  data: {
    title?: string
    metrics?: Array<{
      label: string
      value?: number | string | null
      change?: number | null
      description?: string
      dividends?: Array<{
        amount?: number | null
        recordDate?: string
        exDate?: string
        details?: string
      }>
    }>
  }
}

export function useMetricsSummary(props: MetricsSummaryProps) {
  // 处理指标数据
  const processedMetrics = computed(() => {
    return props.data.metrics?.map(metric => {
      // 确保数值存在且为数字
      let value = metric.value
      if (typeof value === 'string' && !isNaN(Number(value))) {
        value = Number(value)
      }
      
      // 确保变化率存在且为数字
      let change = metric.change
      if (typeof change === 'string' && !isNaN(Number(change))) {
        change = Number(change)
      }
      
      return {
        ...metric,
        value,
        change
      }
    }) || []
  })

  // 获取指标卡片类名
  const getMetricTileClass = (metric: any) => {
    const classes = []
    if (metric.change !== undefined && metric.change !== null) {
      classes.push('has-change')
    }
    if (isDividendMetric(metric)) {
      classes.push('is-dividend')
    }
    if (metric.label && metric.label.includes('股价')) {
      classes.push('metric-tile--price')
    }
    if (metric.label && metric.label.includes('市值')) {
      classes.push('metric-tile--market-cap')
    }
    if (metric.label && metric.label.includes('市盈率')) {
      classes.push('metric-tile--pe-ratio')
    }
    if (metric.label && metric.label.includes('分红')) {
      classes.push('metric-tile--dividend')
    }
    return classes
  }

  // 判断是否为分红指标
  const isDividendMetric = (metric: any) => {
    return metric.dividends && Array.isArray(metric.dividends) && metric.dividends.length > 0
  }

  // 获取值的类名
  const getValueClass = (value: any) => {
    if (typeof value === 'number') {
      return value >= 0 ? 'value-positive' : 'value-negative'
    }
    return ''
  }

  // 格式化值
  const formatValue = (value: any) => {
    if (value === null || value === undefined) {
      return '--'
    }
    
    if (typeof value === 'number') {
      // 如果是小数，保留两位小数
      if (value % 1 !== 0) {
        return value.toFixed(2)
      }
      return value.toString()
    }
    
    return value.toString()
  }

  return {
    processedMetrics,
    getMetricTileClass,
    isDividendMetric,
    getValueClass,
    formatValue
  }
}