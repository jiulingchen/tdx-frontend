// 公司基本信息类型定义
export interface BasicInfo {
  companyName: string
  englishName: string
  shortName: string
  formerName?: string  // 添加曾用简称字段
  relatedListing?: string  // 添加关联上市字段
  code: string
  industry: string
  securityCategory?: string  // 添加证券类别字段
  relatedIndices?: string  // 添加相关指数字段
  listDate: string
  foundDate: string
  capital: string
  legal: string
  generalManager?: string  // 添加总经理字段
  secretary: string
  securitiesRepresentative?: string  // 添加证券事务代表字段
  phone: string
  fax: string
  website: string
  email: string
  regAddress: string
  officeAddress: string
  auditFirm: string
}

export interface BusinessInfo {
  scope: string
  main: string
  intro: string
  history: string
}

export interface IpoInfo {
  // 基本信息
  listDate: string
  onlineIssueDate: string
  
  // 价格信息
  firstOpen: string
  firstClose: string
  issuePrice: string
  faceValue: string
  
  // 发行信息
  method: string
  issueVolume: string
  issueVolumeUnit?: string
  issueVolumeAbs?: string
  
  // 资金信息
  totalMv: string
  issueFee: string
  netProceeds: string
  
  // 股东信息
  oldShareholderVolume: string
  oldShareholderRatio: string
  
  // 中签率信息
  secondaryMarketRate: string
  
  // 认购信息
  onlineOversubscription: string
  offlineOversubscription: string
  offlineValidVolume: string
  paidUpShares: string
  abandonedShares: string
  
  // 市盈率信息
  dilutedPe: string
  weightedPe: string
  
  // 机构信息
  underwriter: string
  sponsor: string
}

export interface RelatedCompany {
  date: string
  name: string
  relationship: string
  ownership?: string
  investBegin?: string
  investEnd?: string
  business?: string
}

export interface ParsedProfile {
  basic: BasicInfo
  business: BusinessInfo
  ipo: IpoInfo
  related: RelatedCompany[]
}
