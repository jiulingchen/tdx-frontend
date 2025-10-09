// 行业分析相关类型定义

// 行业分析数据
export interface IndustryAnalysisData {
  content: string
}

// 行业分析组件Props
export interface IndustryAnalysisProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}