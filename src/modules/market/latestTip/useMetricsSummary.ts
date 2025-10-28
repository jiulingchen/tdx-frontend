// MetricsSummary 组件逻辑
import { computed, type ComputedRef } from 'vue'

interface MetricItem {
  label?: string
  value?: any
  change?: any
  dividends?: any[]
  [key: string]: any
}

interface MetricsSummaryData {
  metricsSummary?: MetricItem[] | string[]
  metrics?: MetricItem[] | string[]
  [key: string]: any
}

interface MetricsSummaryProps {
  data: MetricsSummaryData
}

interface ProcessedMetric extends MetricItem {
  id: number
}

export interface MetricsSummaryReturn {
  processedMetrics: ComputedRef<ProcessedMetric[]>
  getMetricTileClass: (metric: MetricItem) => string[]
  getValueClass: (value: any) => string[]
  formatValue: (value: any) => string
  isDividendMetric: (metric: MetricItem) => boolean
}

export function useMetricsSummary(props: MetricsSummaryProps): MetricsSummaryReturn {
  const processedMetrics = computed(() => {
    const metrics = props.data.metricsSummary || props.data.metrics || []

    if (Array.isArray(metrics)) {
      return metrics.map((item, index) => {
        // 如果是字符串，尝试解析为键值对
        if (typeof item === 'string') {
          // 尝试匹配 "标签: 值" 或 "标签：值" 格式
          const match = item.match(/^([^:：]+)[:：]\s*(.+)$/)
          if (match && match[1] && match[2]) {
            return {
              label: match[1].trim(),
              value: match[2].trim(),
              id: index
            }
          }
          // 如果没有匹配，返回原始字符串作为值
          return {
            label: `指标 ${index + 1}`,
            value: item,
            id: index
          }
        }
        // 如果是对象，直接返回
        return {
          ...item,
          id: index
        }
      })
    }

    return []
  })

  const getMetricTileClass = (metric: MetricItem) => {
    const classes: string[] = []

    if (metric.change !== undefined && metric.change !== null) {
      classes.push('has-change')
    }

    // 根据标签添加特定类名
    if (metric.label) {
      if (metric.label.includes(' dividend') || metric.label.includes('分红')) {
        classes.push('is-dividend')
      }
      if (metric.label.includes('Price') || metric.label.includes('价格')) {
        classes.push('metric-tile--price')
      }
      if (metric.label.includes('Market Cap') || metric.label.includes('市值')) {
        classes.push('metric-tile--market-cap')
      }
      if (metric.label.includes('P/E') || metric.label.includes('市盈率')) {
        classes.push('metric-tile--pe-ratio')
      }
    }

    return classes
  }

  const getValueClass = (value: any) => {
    const classes: string[] = []

    if (typeof value === 'string') {
      // 检查是否包含正负号
      if (value.startsWith('+')) {
        classes.push('value-positive')
      } else if (value.startsWith('-')) {
        classes.push('value-negative')
      }
    } else if (typeof value === 'number') {
      if (value > 0) {
        classes.push('value-positive')
      } else if (value < 0) {
        classes.push('value-negative')
      }
    }

    return classes
  }

  const formatValue = (value: any) => {
    if (value == null) return '--'

    // 如果是数值类型
    if (typeof value === 'number') {
      // 对于较大数值，添加千分位分隔符
      if (Math.abs(value) >= 10000) {
        return value.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
      }
      // 对于较小数值，保留合适的小数位数
      return parseFloat(value.toFixed(2)).toString()
    }

    // 如果是字符串，直接返回
    return value
  }

  const isDividendMetric = (metric: MetricItem) => {
    return Boolean(metric && metric.dividends && Array.isArray(metric.dividends))
  }

  return {
    processedMetrics,
    getMetricTileClass,
    getValueClass,
    formatValue,
    isDividendMetric
  }
}