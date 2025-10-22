import type { ColumnConfig, GenericItem } from '@/components/Common/GenericList/types'

// ETF列表列配置
export const etfListColumns: ColumnConfig[] = [
  { key: 'symbol', label: 'ETF代码', width: '100', sortable: true },
  { key: 'name', label: 'ETF名称', width: '150', sortable: true },
  { key: 'market', label: '市场', width: '80' },
  { 
    key: 'lastPrice', 
    label: '最新价', 
    width: '100', 
    sortable: true,
    formatter: (value: number) => value ? value.toFixed(3) : '--'
  },
  { 
    key: 'changePercent', 
    label: '涨跌幅', 
    width: '100', 
    sortable: true,
    formatter: (value: number) => {
      if (value === undefined) return '--'
      const sign = value > 0 ? '+' : ''
      return `${sign}${value.toFixed(2)}%`
    }
  },
  { 
    key: 'volume', 
    label: '成交量', 
    width: '120', 
    sortable: true,
    formatter: (value: number) => {
      if (value === undefined) return '--'
      if (value >= 100000000) {
        return `${(value / 100000000).toFixed(2)}亿`
      } else if (value >= 10000) {
        return `${(value / 10000).toFixed(2)}万`
      }
      return value.toString()
    }
  },
  { 
    key: 'amount', 
    label: '成交额', 
    width: '120', 
    sortable: true,
    formatter: (value: number) => {
      if (value === undefined) return '--'
      if (value >= 100000000) {
        return `${(value / 100000000).toFixed(2)}亿`
      } else if (value >= 10000) {
        return `${(value / 10000).toFixed(2)}万`
      }
      return value.toString()
    }
  }
]

// 将ETF数据转换为通用列表项
export const convertEtfItemToGeneric = (item: any): GenericItem => {
  return {
    id: item.symbol,
    symbol: item.symbol,
    name: item.name,
    market: item.market,
    lastPrice: item.lastPrice,
    changePercent: item.changePercent,
    volume: item.volume,
    amount: item.amount
  }
}