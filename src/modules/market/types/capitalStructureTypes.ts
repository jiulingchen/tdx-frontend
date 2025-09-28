/**
 * 股本结构相关类型定义
 */

// 股本结构数据
export interface CapitalStructureData {
  dates: string[]
  data: Array<{[key: string]: string}>
}

// 股本变化数据
export interface CapitalChangesData {
  data: Array<{
    date: string
    totalShares: string
    circulatingShares: string
    restrictedShares: string
    changeReason: string
  }>
}

// 限售流通数据
export interface RestrictedCirculationData {
  data: Array<{
    shareholder: string
    releaseDate: string
    newlyAvailable: string
    restrictionType: string
    restrictionReason: string
  }>
}

// 股权激励参与者
export interface EquityIncentiveParticipant {
  name: string
  position: string
  shares: string
  ratio: string
  grantDate: string
  exercisePrice: string
}

// 股权激励方案
export interface EquityIncentivePlan {
  planName: string
  planType: string
  totalShares: string
  totalRatio: string
  grantDate: string
  exercisePrice: string
  participants: Array<EquityIncentiveParticipant>
  // 新增字段用于存储详细信息
  eventDate: string
  latestAnnouncementDate: string
  eventProcess: string
  stockSource: string
  validityPeriod: string
  validityStartDate: string
  validityEndDate: string
  planDescription: string
  priceDeterminationMethod: string
  exerciseConditionDescription: string
  progressDescription: string
}

// 股权激励数据
export interface EquityIncentiveData {
  plans: Array<EquityIncentivePlan>
}

// 完整的股本结构数据
export interface CompleteCapitalStructureData {
  structure: CapitalStructureData | null
  changes: CapitalChangesData | null
  restricted: RestrictedCirculationData | null
  incentives: EquityIncentiveData | null
}

// 组件属性
export interface CapitalStructureProps {
  symbol: string
  market: 'SH' | 'SZ'
}
