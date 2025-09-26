import { computed } from 'vue'
import type { LatestReminderData } from '@/modules/market/latestReminderParser'

export interface LatestReminderProps {
  data?: LatestReminderData
  importance?: string
  date?: string
  source?: string
}

export function useLatestReminder(props: LatestReminderProps) {
  // 计算属性
  const hasStructuredData = computed(() => {
    if (!props.data) return false

    return (
      (props.data.indicatorsTable &&
       props.data.indicatorsTable.headers &&
       props.data.indicatorsTable.headers.length > 0 &&
       props.data.indicatorsTable.rows &&
       props.data.indicatorsTable.rows.length > 0) ||
      (props.data.metricsSummary && props.data.metricsSummary.length > 0) ||
      (props.data.latestEvents && (
        (props.data.latestEvents.announcements && props.data.latestEvents.announcements.length > 0) ||
        (props.data.latestEvents.reports && props.data.latestEvents.reports.length > 0) ||
        (props.data.latestEvents.dividends && props.data.latestEvents.dividends.length > 0) ||
        (props.data.latestEvents.specials && props.data.latestEvents.specials.length > 0)
      )) ||
      (props.data.additionalTables && props.data.additionalTables.length > 0)
    )
  })

  const getImportanceType = (importance: string) => {
    const map: Record<string, string> = {
      high: 'danger',
      medium: 'warning',
      low: 'info'
    }
    return map[importance] || 'info'
  }

  const getImportanceText = (importance: string) => {
    const map: Record<string, string> = {
      high: '高优先级',
      medium: '中优先级',
      low: '低优先级'
    }
    return map[importance] || '中优先级'
  }

  const formatDate = (d: any) => {
    try {
      const date = new Date(d)
      // 检查日期是否有效
      if (isNaN(date.getTime())) {
        return String(d)
      }

      // 获取完整的日期和时间信息
      const y = date.getFullYear()
      const m = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')

      // 返回完整的时间格式 YYYY-MM-DD HH:mm:ss
      return `${y}-${m}-${day} ${hours}:${minutes}:${seconds}`
    } catch (e) {
      return String(d)
    }
  }

  return {
    hasStructuredData,
    getImportanceType,
    getImportanceText,
    formatDate
  }
}