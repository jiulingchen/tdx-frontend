// 业内点评相关类型定义

// 投资者互动项目
export interface InvestorInteraction {
  date: string
  question: string
  answer: string
  type: '投资者问' | '公司答复'
}

// 业内点评项目
export interface IndustryComment {
  date: string
  title: string
  source: string
  content: string
}

// 业内点评数据
export interface IndustryCommentsData {
  investorInteractions: InvestorInteraction[]
  industryComments: IndustryComment[]
}

// 业内点评组件Props
export interface IndustryCommentsProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

// 投资者互动组件Props
export interface InvestorInteractionsProps {
  data: InvestorInteraction[]
  loading: boolean
}

// 业内点评组件Props
export interface IndustryCommentsSectionProps {
  data: IndustryComment[]
  loading: boolean
}
