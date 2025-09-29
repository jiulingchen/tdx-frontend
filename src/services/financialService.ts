/**
 * 财务分析服务
 */
import http from '../api/http'
import { 
  parseFinancialIndicators, 
  parseReportSummary, 
  parseSubjectChanges, 
  parseRingAnalysis,
  type FinancialIndicators,
  type ReportSummary,
  type SubjectChange,
  type RingAnalysisData
} from '../utils/financialDataParser'

// API响应接口
export interface FinancialData {
  symbol: string
  market: string
  count: number
  items: FinancialItem[]
  timestamp?: string
}

export interface FinancialItem {
  name: string
  filename: string
  start: number
  length: number
  content: string
}

// 解析后的财务数据
export interface ParsedFinancialContent {
  financialIndicators: FinancialIndicators
  reportSummary: ReportSummary
  subjectChanges: SubjectChange[]
  ringAnalysis: RingAnalysisData
}

// 获取财务数据
export const fetchFinancialData = async (symbol: string, market?: string): Promise<{ data: FinancialData, content: ParsedFinancialContent }> => {
  try {
    const params: any = { symbol }
    if (market) {
      params.market = market
    }

    const response = await http.get<FinancialData>(`/api/market/financials`, { params })

    // 解析content字段
    let parsedContent: ParsedFinancialContent = {
      financialIndicators: {
        mainIndicators: [],
        solvencyIndicators: [],
        operationalIndicators: [],
        profitabilityIndicators: [],
        growthIndicators: []
      },
      reportSummary: {
        reportDate: '',
        balanceSheet: [],
        incomeStatement: [],
        cashFlowStatement: []
      },
      subjectChanges: [],
      ringAnalysis: {
        period: '',
        items: []
      }
    }

    if (response.data.items && response.data.items.length > 0 && response.data.items[0]) {
      const content = response.data.items[0].content || ''
      parsedContent.financialIndicators = parseFinancialIndicators(content)
      parsedContent.reportSummary = parseReportSummary(content)
      parsedContent.subjectChanges = parseSubjectChanges(content)
      parsedContent.ringAnalysis = parseRingAnalysis(content)
    }

    return {
      data: response.data,
      content: parsedContent
    }
  } catch (error) {
    // 如果是请求被取消，不显示错误信息
    if (error && typeof error === 'object' && 'name' in error && error.name === 'CanceledError') {
      console.warn('财务数据请求被取消')
      throw error
    }
    console.error('获取财务数据失败:', error)
    throw error
  }
}
