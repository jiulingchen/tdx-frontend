export interface RelatedStockItem {
  code: string
  name: string
  reason?: string
  market?: string
  // 可选的财务列（同大股东个股等表格使用）
  rank?: string
  eps?: string                 // 每股收益(元)
  bvps?: string                // 每股净资产(元)
  revenue?: string             // 营业收入(元)
  operatingProfit?: string     // 营业利润(元)
  netProfit?: string           // 净利润(元)
  netProfitGrowth?: string     // 净利润增长率（同行业个股使用）
}

export interface RelatedStocksData {
  sameMajorShareholder: RelatedStockItem[]
  sameIndustry: RelatedStockItem[]
  similarShareCapital: RelatedStockItem[]
  sameRegion: RelatedStockItem[]
}

export interface RelatedStocksProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

