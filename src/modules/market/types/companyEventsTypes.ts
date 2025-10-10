// 公司大事相关类型定义

// 公司大事项目
export interface CompanyEvent {
  id: string
  date: string
  title: string
  content: string
  type: '公告' | '重大事项' | '财务报告' | '股东大会' | '投资事项' | '股权变动' | '其他'
  importance: '高' | '中' | '低'
  source: string
  url?: string
}

// 公司大事数据
export interface CompanyEventsData {
  events: CompanyEvent[]
  total: number
  hasMore: boolean
}

// 公司大事组件Props
export interface CompanyEventsProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

// 公司大事列表组件Props
export interface CompanyEventsListProps {
  data: CompanyEvent[]
  loading: boolean
  error?: string | null
}

// 公司大事项组件Props
export interface CompanyEventItemProps {
  event: CompanyEvent
}

// 公司大事分类统计
export interface CompanyEventsStats {
  total: number
  byType: Record<string, number>
  byImportance: Record<string, number>
}
