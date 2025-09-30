/**
 * 资本运作相关类型定义
 */

// 基础数据项接口
export interface CapitalOperationItem {
  id: string
  date: string
  title: string
  content: string
  amount?: string
  status?: string
  source?: string
}

// 募集资金来源
export interface FundingSourceItem extends CapitalOperationItem {
  sourceType: string
  issueStartDate: string
  issuePrice: string
  amount: string
}

// 项目投资
export interface ProjectInvestmentItem extends CapitalOperationItem {
  projectName: string
  investmentAmount: string
  constructionPeriod: string  // 建设期(月)
  averageProfitRate: string   // 平均投资利润率(%)
}

// 股权投资
export interface EquityInvestmentItem extends CapitalOperationItem {
  endDate: string                    // 截止日期
  targetCompanyName: string          // 所持对象名称
  initialInvestmentAmount: string    // 初始投资金额(元)
  initialShareCount: string          // 期初股份数(股)
  endBookValue: string               // 期末账面价值(元)
  endShareCount: string              // 期末持股数(股)
  reportPeriodProfitLoss: string     // 报告期投资损益(元)
}

// 股权转让
export interface EquityTransferItem extends CapitalOperationItem {
  announcementDate: string    // 公告日期
  transactionProgress: string // 交易进度
  transferor: string          // 出让方
  transferee: string          // 受让方
  transactionTarget: string   // 交易标的
  transactionAmount: string   // 交易金额(元)
  transactionShares: string   // 交易股数(股)
  transactionOverview: string // 交易概述
}

// 收购兼并
export interface MergerAcquisitionItem extends CapitalOperationItem {
  announcementDate: string    // 公告日期
  transactionAmount: string   // 交易金额(元)
  transactionOverview: string // 交易概述
}

// 资产出售
export interface AssetSaleItem extends CapitalOperationItem {
  assetType: string
  saleAmount: string
  buyer: string
  saleReason: string
}

// 股权质押
export interface EquityPledgeItem extends CapitalOperationItem {
  pledgor: string
  pledgee: string
  pledgeAmount: string
  pledgeRatio: string
  pledgeDate: string
  releaseDate?: string
}

// 股权冻结
export interface EquityFreezeItem extends CapitalOperationItem {
  frozenParty: string
  freezeAmount: string
  freezeRatio: string
  freezeDate: string
  releaseDate?: string
  freezeReason: string
}

// 股份回购
export interface ShareRepurchaseItem extends CapitalOperationItem {
  announcementDate: string        // 公告日期
  transactionProgress: string     // 交易进度
  maxRepurchaseShares: string     // 回购数量上限(股)
  minRepurchaseShares: string     // 回购数量下限(股)
  maxRepurchaseAmount: string     // 回购金额上限(元)
  minRepurchaseAmount: string     // 回购金额下限(元)
  maxRepurchasePrice: string      // 回购价格上限(元)
  minRepurchasePrice: string      // 回购价格下限(元)
  deadlineDate: string            // 截止日期
  actualRepurchaseShares: string  // 已回购股数(股)
  actualRepurchaseAmount: string  // 已回购金额(元)
  actualMinPrice: string          // 回购价格最低(元)
  actualMaxPrice: string          // 回购价格最高(元)
}

// 重大担保
export interface MajorGuaranteeItem extends CapitalOperationItem {
  guarantor: string
  guaranteeAmount: string
  guaranteeType: string
  guaranteePeriod: string
  guaranteePurpose: string
}

// 资本运作数据接口
export interface CapitalOperationsData {
  fundingSource: FundingSourceItem[]
  projectInvestment: ProjectInvestmentItem[]
  equityInvestment: EquityInvestmentItem[]
  equityTransfer: EquityTransferItem[]
  mergerAcquisition: MergerAcquisitionItem[]
  assetSale: AssetSaleItem[]
  equityPledge: EquityPledgeItem[]
  equityFreeze: EquityFreezeItem[]
  shareRepurchase: ShareRepurchaseItem[]
  majorGuarantee: MajorGuaranteeItem[]
  updateDate: string
}

// 组件属性接口
export interface CapitalOperationsProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

// 组件数据接口
export interface CapitalOperationsSectionData {
  capitalOperationsData: CapitalOperationsData | null
  loading: boolean
  error: string | null
  hasData: boolean
  isEmpty: boolean
  refresh: () => Promise<void>
  fetchCapitalOperations: (symbol: string, market: string) => Promise<void>
}
