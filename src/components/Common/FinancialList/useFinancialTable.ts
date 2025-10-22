import type { FinancialItem } from './types'

export function useFinancialTable(
  _props: { items?: FinancialItem[]; loading?: boolean; type?: 'stock' | 'cb' | 'etf' },
  emit: (e: 'view-details', item: FinancialItem) => void
) {
  const tableRowClassName = () => {
    return 'financial-table-row'
  }

  const onViewDetails = (item: FinancialItem) => {
    emit('view-details', item)
  }

  // 获取市场标签类型
  const getMarketTagType = (market: string) => {
    switch (market) {
      case 'SH':
        return 'success'
      case 'SZ':
        return 'warning'
      default:
        return 'info'
    }
  }

  // 获取市场显示名称
  const getMarketDisplayName = (market: string) => {
    switch (market) {
      case 'SH':
        return '沪市'
      case 'SZ':
        return '深市'
      default:
        return market
    }
  }

  // 格式化价格
  const formatPrice = (price: number | undefined) => {
    if (price === undefined || price === null) return '--'
    return price.toFixed(2)
  }

  // 获取价格变化类名
  const getPriceChangeClass = (change: number | undefined) => {
    if (change === undefined || change === null) return ''
    return change > 0 ? 'up' : change < 0 ? 'down' : ''
  }

  // 格式化涨跌幅
  const formatChangePercent = (changePercent: number | undefined) => {
    if (changePercent === undefined || changePercent === null) return '--'
    const sign = changePercent > 0 ? '+' : ''
    return `${sign}${changePercent.toFixed(2)}%`
  }

  return {
    tableRowClassName,
    onViewDetails,
    getMarketTagType,
    getMarketDisplayName,
    formatPrice,
    getPriceChangeClass,
    formatChangePercent
  }
}