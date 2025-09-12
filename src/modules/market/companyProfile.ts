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
  listDate: string
  firstOpen: string
  firstClose: string
  issueVolume: string
  issuePrice: string
  faceValue: string
  method: string
  totalMv: string
  underwriter: string
  issueVolumeUnit?: string
  issueVolumeAbs?: string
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