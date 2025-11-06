import type { FinancialItem } from '@/components/Common/FinancialList/types'
import type { EtfItem } from '@/modules/etf/useEtf'

// 将ETF数据转换为通用金融产品列表项
export const convertEtfItemToFinancial = (item: EtfItem): FinancialItem => {
  return {
    id: item.symbol,
    symbol: item.symbol,
    name: item.name || '',
    market: item.market,
    lastPrice: item.lastPrice,
    changePercent: item.changePercent,
    change: item.lastPrice && item.preClose ? item.lastPrice - item.preClose : undefined,
    volume: item.volume,
    amount: item.amount,
    category: item.category,
    open: item.open,
    high: item.high,
    low: item.low,
    preClose: item.preClose
  }
}
