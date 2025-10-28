import {computed, ref, watch} from 'vue'
import {parseCompanyProfileContent, type ParsedProfile} from '@/modules/market'

export interface CompanyOverviewProps {
  content?: string
  symbol?: string
}

export function useCompanyOverview(props: CompanyOverviewProps) {
  // 折叠面板状态管理，默认展开基本资料和经营信息
  const activeCollapseItems = ref(['basic', 'business'])

  // 获取各模块数据数量（用于展示徽章）
  function getBasicInfoCount(): number {
    const info = basicInfo.value
    const fields = [
      info.companyName, info.englishName, info.shortName, info.code,
      info.industry, info.listDate, info.foundDate, info.capital,
      info.legal, info.secretary, info.phone, info.fax,
      info.website, info.email, info.regAddress, info.officeAddress, info.auditFirm
    ]
    return fields.filter(field => field && field !== '-').length
  }

  function getBusinessInfoCount(): number {
    const info = businessInfo.value
    const fields = [info.scope, info.main, info.intro, info.history]
    return fields.filter(field => field && field !== '-').length
  }

  function getIpoInfoCount(): number {
    const info = ipoInfo.value
    const fields = [
      info.listDate, info.firstOpen, info.firstClose, info.issuePrice,
      info.faceValue, info.method, info.underwriter
    ]
    return fields.filter(field => field && field !== '-').length
  }

  // 解析公司资料内容
  const parsed = computed<ParsedProfile>(() => parseCompanyProfileContent(props.content || ''))

  // 从首行头部提取名称兜底：例如 "◇000001 平安银行 更新日期：..."
  const headerCompanyName = computed(() => {
    const first = (props.content || '').split(/\r?\n/, 1)[0] || ''
    const m = first.match(/◇\s*\S+\s+([^\s]+)\s/)
    return m && m[1] ? m[1].trim() : ''
  })

  // 兜底字段提取函数
  const fallbackField = (pattern: RegExp, groupIndex = 1): string => {
    const c = props.content || ''
    const m = c.match(pattern)
    return m && m[groupIndex] ? m[groupIndex].trim().replace(/\s+/g, ' ') : ''
  }

  // 基本资料
  const basicInfo = computed(() => {
    const parsedBasic = parsed.value?.basic || {}
    return {
      companyName: parsedBasic.companyName || headerCompanyName.value || fallbackField(/公司名称\s*[|｜]\s*([^\r\n|｜]+)/),
      englishName: parsedBasic.englishName || fallbackField(/英文名称\s*[|｜]\s*([^\r\n|｜]+)/),
      shortName: parsedBasic.shortName || fallbackField(/证券简称\s*[|｜]\s*([^\r\n|｜]+)/),
      code: parsedBasic.code || props.symbol || fallbackField(/证券代码\s*[|｜]\s*([^\r\n|｜]+)/),
      industry: parsedBasic.industry || fallbackField(/行业类别\s*[|｜]\s*([^\r\n|｜]+)/),
      listDate: parsedBasic.listDate || fallbackField(/上市日期\s*[|｜]\s*([^\r\n|｜]+)/),
      foundDate: parsedBasic.foundDate || fallbackField(/成立日期\s*[|｜]\s*([^\r\n|｜]+)/),
      capital: parsedBasic.capital || fallbackField(/注册资本\s*[|｜]\s*([^\r\n|｜]+)/),
      legal: parsedBasic.legal || fallbackField(/法人代表\s*[|｜]\s*([^\r\n|｜]+)/),
      secretary: parsedBasic.secretary || fallbackField(/公司董秘\s*[|｜]\s*([^\r\n|｜]+)/),
      phone: parsedBasic.phone || fallbackField(/联系电话\s*[|｜]\s*([^\r\n|｜]+)/),
      fax: parsedBasic.fax || fallbackField(/传真\s*[|｜]\s*([^\r\n|｜]+)/),
      website: parsedBasic.website || fallbackField(/公司网址\s*[|｜]\s*([^\r\n|｜]+)/),
      email: parsedBasic.email || fallbackField(/电子信箱\s*[|｜]\s*([^\r\n|｜]+)/),
      regAddress: parsedBasic.regAddress || fallbackField(/注册地址\s*[|｜]\s*([^\r\n|｜]+)/),
      officeAddress: parsedBasic.officeAddress || fallbackField(/办公地址\s*[|｜]\s*([^\r\n|｜]+)/),
      auditFirm: parsedBasic.auditFirm || fallbackField(/会计事务所\s*[|｜]\s*([^\r\n|｜]+)/)
    }
  })

  // 经营范围与简介
  const businessInfo = computed(() => {
    const parsedBusiness = parsed.value?.business || {}
    return {
      scope: parsedBusiness.scope || fallbackField(/经营范围\s*[|｜]\s*([^\r\n|｜]+)/),
      main: parsedBusiness.main || fallbackField(/主营业务\s*[|｜]\s*([^\r\n|｜]+)/),
      intro: parsedBusiness.intro || fallbackField(/公司简介\s*[|｜]\s*([^\r\n|｜]+)/),
      history: parsedBusiness.history || fallbackField(/历史沿革\s*[|｜]\s*([^\r\n|｜]+)/) || fallbackField(/公司沿革\s*[|｜]\s*([^\r\n|｜]+)/) || fallbackField(/发展历程\s*[|｜]\s*([^\r\n|｜]+)/)
    }
  })

  // 发行上市
  const ipoInfo = computed(() => {
    const parsedIpo = parsed.value?.ipo || {}
    return {
      listDate: parsedIpo.listDate || fallbackField(/上市日期\s*[|｜]\s*([^\r\n|｜]+)/),
      onlineIssueDate: parsedIpo.onlineIssueDate || fallbackField(/发行日期\s*[|｜]\s*([^\r\n|｜]+)/),
      firstOpen: parsedIpo.firstOpen || fallbackField(/首发开盘价\s*[|｜]\s*([^\r\n|｜]+)/),
      firstClose: parsedIpo.firstClose || fallbackField(/首发收盘价\s*[|｜]\s*([^\r\n|｜]+)/),
      issuePrice: parsedIpo.issuePrice || fallbackField(/发行价格\s*[|｜]\s*([^\r\n|｜]+)/),
      faceValue: parsedIpo.faceValue || fallbackField(/面值\s*[|｜]\s*([^\r\n|｜]+)/),
      method: parsedIpo.method || fallbackField(/发行方式\s*[|｜]\s*([^\r\n|｜]+)/),
      issueVolume: parsedIpo.issueVolume || fallbackField(/发行数量\s*[|｜]\s*([^\r\n|｜]+)/),
      issueFee: parsedIpo.issueFee || fallbackField(/发行费用\s*[|｜]\s*([^\r\n|｜]+)/),
      netProceeds: parsedIpo.netProceeds || fallbackField(/募集资金净额\s*[|｜]\s*([^\r\n|｜]+)/),
      totalMv: parsedIpo.totalMv || fallbackField(/发行总市值\s*[|｜]\s*([^\r\n|｜]+)/),
      oldShareholderVolume: parsedIpo.oldShareholderVolume || fallbackField(/老股东配售数量\s*[|｜]\s*([^\r\n|｜]+)/),
      oldShareholderRatio: parsedIpo.oldShareholderRatio || fallbackField(/老股东配售比例\s*[|｜]\s*([^\r\n|｜]+)/),
      secondaryMarketRate: parsedIpo.secondaryMarketRate || fallbackField(/二级市场中签率\s*[|｜]\s*([^\r\n|｜]+)/),
      onlineOversubscription: parsedIpo.onlineOversubscription || fallbackField(/网上超额认购倍数\s*[|｜]\s*([^\r\n|｜]+)/),
      offlineOversubscription: parsedIpo.offlineOversubscription || fallbackField(/网下超额认购倍数\s*[|｜]\s*([^\r\n|｜]+)/),
      offlineValidVolume: parsedIpo.offlineValidVolume || fallbackField(/网下有效申购股数\s*[|｜]\s*([^\r\n|｜]+)/),
      paidUpShares: parsedIpo.paidUpShares || fallbackField(/网上发行股数\s*[|｜]\s*([^\r\n|｜]+)/),
      abandonedShares: parsedIpo.abandonedShares || fallbackField(/放弃认购股数\s*[|｜]\s*([^\r\n|｜]+)/),
      dilutedPe: parsedIpo.dilutedPe || fallbackField(/稀释市盈率\s*[|｜]\s*([^\r\n|｜]+)/),
      weightedPe: parsedIpo.weightedPe || fallbackField(/加权市盈率\s*[|｜]\s*([^\r\n|｜]+)/),
      underwriter: parsedIpo.underwriter || fallbackField(/主承销商\s*[|｜]\s*([^\r\n|｜]+)/),
      sponsor: parsedIpo.sponsor || fallbackField(/上市保荐人\s*[|｜]\s*([^\r\n|｜]+)/)
    }
  })

  // 发行数量格式化
  const issueVolume = computed(() => {
    const info = ipoInfo.value
    if (!info.issueVolume) return '-'
    const abs = info.issueVolume
    const unit = parsed.value?.ipo?.issueVolumeUnit || '万股'
    return `${abs}${unit}`
  })

  // 发行总市值格式化
  const totalMv = computed(() => {
    const info = ipoInfo.value
    if (!info.totalMv) return '-'
    const abs = info.totalMv
    const unit = parsed.value?.ipo?.issueVolumeUnit === '万股' ? '万元' : '亿元'
    return `${abs}${unit}`
  })

  // 关联企业
  const companies = computed(() => parsed.value?.related || [])

  // 关联企业预览
  const relatedPreview = computed(() => {
    const c = props.content || ''
    const m = c.match(/【4\.关联企业】[\s\S]*?(?=【\d+\.|$)/)
    return m ? m[0] : ''
  })

  // 监听关联企业数据变化，动态调整折叠状态
  watch(companies, (newCompanies) => {
    const hasRelatedCompanies = newCompanies && newCompanies.length > 0
    
    if (hasRelatedCompanies) {
      // 有关联企业数据时，展开关联企业部分
      if (!activeCollapseItems.value.includes('related')) {
        activeCollapseItems.value.push('related')
      }
    } else {
      // 无关联企业数据时，折叠关联企业部分
      const index = activeCollapseItems.value.indexOf('related')
      if (index > -1) {
        activeCollapseItems.value.splice(index, 1)
      }
    }
  }, { immediate: true })

  // 监听发行上市数据变化，动态调整折叠状态
  watch(ipoInfo, (newIpoInfo) => {
    const hasIpoData = newIpoInfo && (
      newIpoInfo.listDate || 
      newIpoInfo.issuePrice || 
      newIpoInfo.method || 
      newIpoInfo.underwriter ||
      newIpoInfo.firstOpen ||
      newIpoInfo.firstClose
    )
    
    if (hasIpoData) {
      // 有发行上市数据时，展开发行上市部分
      if (!activeCollapseItems.value.includes('ipo')) {
        activeCollapseItems.value.push('ipo')
      }
    } else {
      // 无发行上市数据时，折叠发行上市部分
      const index = activeCollapseItems.value.indexOf('ipo')
      if (index > -1) {
        activeCollapseItems.value.splice(index, 1)
      }
    }
  }, { immediate: true })

  // 监听经营信息数据变化，动态调整折叠状态
  watch(businessInfo, (newBusinessInfo) => {
    const hasBusinessData = newBusinessInfo && (
      newBusinessInfo.scope || 
      newBusinessInfo.main || 
      newBusinessInfo.intro || 
      newBusinessInfo.history
    )
    
    if (hasBusinessData) {
      // 有经营信息数据时，展开经营信息部分
      if (!activeCollapseItems.value.includes('business')) {
        activeCollapseItems.value.push('business')
      }
    } else {
      // 无经营信息数据时，折叠经营信息部分
      const index = activeCollapseItems.value.indexOf('business')
      if (index > -1) {
        activeCollapseItems.value.splice(index, 1)
      }
    }
  }, { immediate: true })

  // 监听基本资料数据变化，动态调整折叠状态
  watch(basicInfo, (newBasicInfo) => {
    const hasBasicData = newBasicInfo && (
      newBasicInfo.companyName || 
      newBasicInfo.code || 
      newBasicInfo.industry || 
      newBasicInfo.listDate ||
      newBasicInfo.foundDate ||
      newBasicInfo.legal ||
      newBasicInfo.secretary
    )
    
    if (hasBasicData) {
      // 有基本资料数据时，展开基本资料部分
      if (!activeCollapseItems.value.includes('basic')) {
        activeCollapseItems.value.push('basic')
      }
    } else {
      // 无基本资料数据时，折叠基本资料部分
      const index = activeCollapseItems.value.indexOf('basic')
      if (index > -1) {
        activeCollapseItems.value.splice(index, 1)
      }
    }
  }, { immediate: true })

  // URL格式化
  const formatUrl = (url: string): string => {
    if (!url) return ''
    return url.startsWith('http') ? url : `http://${url}`
  }

  // 关联关系标签类型
  const tagType = (relationship: string): '' | 'success' | 'warning' | 'danger' | 'info' | 'primary' => {
    if (relationship.includes('控股') || relationship.includes('母公司') || relationship.includes('子公司')) return 'danger'
    if (relationship.includes('参股')) return 'warning'
    if (relationship.includes('关联')) return 'success'
    return 'info'
  }

  return {
    activeCollapseItems,
    getBasicInfoCount,
    getBusinessInfoCount,
    getIpoInfoCount,
    basicInfo,
    businessInfo,
    ipoInfo,
    issueVolume,
    totalMv,
    companies,
    relatedPreview,
    formatUrl,
    tagType
  }
}