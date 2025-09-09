import { 
  DataBoard, 
  Refresh, 
  TrendCharts, 
  DataAnalysis, 
  Money 
} from '@element-plus/icons-vue'

export interface MarketOverview {
  szCount: number
  shCount: number
  totalVolume: number
  totalAmount: number
}

export interface Props {
  overview: MarketOverview
}

export interface Emits {
  (e: 'refresh'): void
}

// 组合式函数
export function useMarketOverviewSection(emit: (e: 'refresh') => void) {
  // 方法
  const handleRefresh = () => {
    emit('refresh')
  }

  const formatVolume = (volume: number): string => {
    if (volume >= 100000000) {
      return `${(volume / 100000000).toFixed(2)}亿`
    } else if (volume >= 10000) {
      return `${(volume / 10000).toFixed(2)}万`
    }
    return volume.toString()
  }

  const formatAmount = (amount: number): string => {
    if (amount >= 100000000) {
      return `${(amount / 100000000).toFixed(2)}亿`
    } else if (amount >= 10000) {
      return `${(amount / 10000).toFixed(2)}万`
    }
    return amount.toFixed(2)
  }

  return {
    handleRefresh,
    formatVolume,
    formatAmount
  }
}