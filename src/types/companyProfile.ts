// 公司基本信息类型定义
export interface BasicInfo {
  companyName: string
  englishName: string
  shortName: string
  code: string
  industry: string
  listDate: string
  foundDate: string
  capital: string
  legal: string
  secretary: string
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