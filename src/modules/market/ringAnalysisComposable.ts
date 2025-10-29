import type { RingAnalysisData } from '@/modules/market/utils/financialDataParser'

export interface RingAnalysisProps {
  loading?: boolean
  analysis?: RingAnalysisData
}

export function useRingAnalysis(props: RingAnalysisProps) {
  const getAnalysisType = (type: string) => {
    switch (type) {
      case '增长': return 'success'
      case '下降': return 'danger'
      case '持平': return 'info'
      default: return 'warning'
    }
  }

  return {
    getAnalysisType
  }
}