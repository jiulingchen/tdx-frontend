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
  amount: string
  purpose: string
}

// 项目投资
export interface ProjectInvestmentItem extends CapitalOperationItem {
  projectName: string
  investmentAmount: string
  projectType: string
  progress: string
}

// 股权投资
export interface EquityInvestmentItem extends CapitalOperationItem {
  targetCompany: string
  investmentAmount: string
  shareRatio: string
  investmentType: string
}

// 股权转让
export interface EquityTransferItem extends CapitalOperationItem {
  transferor: string
  transferee: string
  transferAmount: string
  shareRatio: string
  transferType: string
}

// 收购兼并
export interface MergerAcquisitionItem extends CapitalOperationItem {
  targetCompany: string
  transactionAmount: string
  acquisitionType: string
  completionDate?: string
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
  repurchaseAmount: string
  repurchasePrice: string
  repurchaseRatio: string
  repurchasePurpose: string
  completionDate?: string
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
