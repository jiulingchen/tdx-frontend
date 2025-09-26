// LatestEvents 组件逻辑
import { computed, ComputedRef } from 'vue'

interface LatestEventsData {
  [key: string]: any
}

interface LatestEventsProps {
  data: LatestEventsData
}

export interface LatestEventsReturn {
  formatEventContent: (content: string) => { date: string; content: string }
}

export function useLatestEvents(props: LatestEventsProps): LatestEventsReturn {
  const formatEventContent = (content: string) => {
    if (!content) return { date: '', content: '' }

    // 如果内容包含日期格式，提取日期和内容
    const dateRegex = /^(\d{4}[-/]\d{1,2}[-/]\d{1,2})\s*(.*)$/
    const match = content.match(dateRegex)

    if (match) {
      return {
        date: match[1],
        content: match[2] || ''
      }
    }

    return {
      date: '',
      content: content
    }
  }

  return {
    formatEventContent
  }
}