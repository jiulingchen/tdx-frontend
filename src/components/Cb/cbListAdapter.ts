import type { GenericItem } from '@/components/Common/GenericList/types'
import type { ConvertibleBondListItem } from '@/modules/cb/types/cbTypes'

// 列配置接口定义
interface ColumnConfig {
  key: string
  label: string
  width?: string | number
  minWidth?: string | number
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  className?: string | ((value: any, row: any) => string)
  formatter?: (value: any, row: any) => string
}

// 可转债列表列配置
export const cbListColumns: ColumnConfig[] = [
  { key: 'symbol', label: '转债代码', width: '100', sortable: true },
  { key: 'name', label: '转债名称', width: '150', sortable: true },
  { key: 'issue_scale', label: '发行规模(亿)', width: '120' },
  { key: 'credit_rating', label: '信用评级', width: '100' },
  { key: 'list_date', label: '上市日期', width: '120' },
  { 
    key: 'conversionPremium', 
    label: '转股溢价率', 
    width: '120', 
    formatter: (value: number) => {
      if (value === undefined) return '--'
      const sign = value > 0 ? '+' : ''
      return `${sign}${value.toFixed(2)}%`
    }
  },
  { 
    key: 'bondYield', 
    label: '债券收益率', 
    width: '120', 
    formatter: (value: number) => {
      if (value === undefined) return '--'
      return `${value.toFixed(2)}%`
    }
  },
  { 
    key: 'volume', 
    label: '成交量', 
    width: '120', 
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

// 将可转债数据转换为通用列表项
export const convertCbItemToGeneric = (item: ConvertibleBondListItem): GenericItem => {
  // 处理名称中的乱码问题
  const cleanName = item.name?.replace(/[]/g, '') || item.name || '';
  
  return {
    id: item.symbol,
    symbol: item.symbol,
    name: cleanName,
    market: item.market,
    issue_scale: item.issue_scale,
    credit_rating: item.credit_rating,
    list_date: item.list_date,
    underlyingSymbol: item.underlyingSymbol || '',
    underlyingName: item.underlyingName || '',
    conversionPremium: item.conversionPremium !== undefined ? parseFloat(item.conversionPremium as any) : undefined,
    bondYield: item.bondYield !== undefined ? parseFloat(item.bondYield as any) : undefined,
    volume: item.volume !== undefined ? parseInt(item.volume as any) : undefined,
    updateTime: item.updateTime
  }
}