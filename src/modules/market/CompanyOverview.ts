import { computed, ref } from 'vue'
import { parseCompanyProfileContent, type ParsedProfile } from '@/modules/market/companyProfile'

export interface Props {
  content?: string
  symbol?: string
}

export function useCompanyOverview(props: Props) {
  // 折叠面板状态管理，默认展开基本资料和经营信息
  const activeCollapseItems = ref(['basic', 'business'])

  // 解析公司资料内容
  const parsed = computed<ParsedProfile>(() => parseCompanyProfileContent(props.content || ''))

  // 从首行头部提取名称兜底：例如 "◇000001 平安银行 更新日期：..."
  const headerCompanyName = computed(() => {
    const first = (props.content || '').split(/\r?\n/, 1)[0] || ''
    const m = first.match(/◇\s*\S+\s+([^\s]+)\s/)
    return m ? m[1].trim() : ''
  })

  // 兜底字段提取函数
  const fallbackField = (pattern: RegExp, groupIndex = 1): string => {
    const c = props.content || ''
    const m = c.match(pattern)
    return m ? m[groupIndex].trim().replace(/\s+/g, ' ') : ''
  }

  // 基本资料
  const basicInfo = computed(() => {
    const parsedBasic = parsed.value?.basic || {}
    return {
      companyName: parsedBasic.companyName || headerCompanyName.value || fallbackField(/公司名称[：:]\s*([^\r\n]+)/i),
      englishName: parsedBasic.englishName || fallbackField(/英文名称[：:]\s*([^\r\n]+)/i),
      shortName: parsedBasic.shortName || fallbackField(/证券简称[：:]\s*([^\r\n]+)/i),
      code: parsedBasic.code || fallbackField(/证券代码[：:]\s*([^\r\n]+)/i),
      relatedListing: parsedBasic.relatedListing || fallbackField(/关联上市[：:]\s*([^\r\n]+)/i),
      industry: parsedBasic.industry || fallbackField(/行业类别[：:]\s*([^\r\n]+)/i),
      listDate: parsedBasic.listDate || fallbackField(/上市日期[：:]\s*([^\r\n]+)/i),
      foundDate: parsedBasic.foundDate || fallbackField(/成立日期[：:]\s*([^\r\n]+)/i),
      capital: parsedBasic.capital || fallbackField(/注册资本[：:]\s*([^\r\n]+)/i),
      legal: parsedBasic.legal || fallbackField(/法人代表[：:]\s*([^\r\n]+)/i),
      secretary: parsedBasic.secretary || fallbackField(/董秘[：:]\s*([^\r\n]+)/i),
      phone: parsedBasic.phone || fallbackField(/联系电话[：:]\s*([^\r\n]+)/i),
      fax: parsedBasic.fax || fallbackField(/传真[：:]\s*([^\r\n]+)/i),
      website: parsedBasic.website || fallbackField(/公司网址[：:]\s*([^\r\n]+)/i),
      email: parsedBasic.email || fallbackField(/电子邮箱[：:]\s*([^\r\n]+)/i),
      regAddress: parsedBasic.regAddress || fallbackField(/注册地址[：:]\s*([^\r\n]+)/i),
      officeAddress: parsedBasic.officeAddress || fallbackField(/办公地址[：:]\s*([^\r\n]+)/i),
      auditFirm: parsedBasic.auditFirm || fallbackField(/审计机构[：:]\s*([^\r\n]+)/i)
    }
  })

  // 经营信息
  const businessInfo = computed(() => {
    const parsedBusiness = parsed.value?.business || {}
    return {
      scope: parsedBusiness.scope || fallbackField(/经营范围[：:]\s*([^\r\n]+)/i),
      main: parsedBusiness.main || fallbackField(/主营业务[：:]\s*([^\r\n]+)/i),
      intro: parsedBusiness.intro || fallbackField(/公司简介[：:]\s*([^\r\n]+)/i),
      history: parsedBusiness.history || fallbackField(/发展历程[：:]\s*([^\r\n]+)/i)
    }
  })

  // IPO信息
  const ipoInfo = computed(() => {
    const parsedIpo = parsed.value?.ipo || {}
    return {
      listDate: parsedIpo.listDate || fallbackField(/上市日期[：:]\s*([^\r\n]+)/i),
      firstOpen: parsedIpo.firstOpen || fallbackField(/首日开盘[：:]\s*([^\r\n]+)/i),
      firstClose: parsedIpo.firstClose || fallbackField(/首日收盘[：:]\s*([^\r\n]+)/i),
      issuePrice: parsedIpo.issuePrice || fallbackField(/发行价格[：:]\s*([^\r\n]+)/i),
      faceValue: parsedIpo.faceValue || fallbackField(/面值[：:]\s*([^\r\n]+)/i),
      method: parsedIpo.method || fallbackField(/发行方式[：:]\s*([^\r\n]+)/i),
      underwriter: parsedIpo.underwriter || fallbackField(/主承销商[：:]\s*([^\r\n]+)/i)
    }
  })

  // 获取各模块数据数量（用于展示徽章）
  const getBasicInfoCount = (): number => {
    const info = basicInfo.value
    const fields = [
      info.companyName, info.englishName, info.shortName, info.code,
      info.industry, info.listDate, info.foundDate, info.capital,
      info.legal, info.secretary, info.phone, info.fax,
      info.website, info.email, info.regAddress, info.officeAddress, info.auditFirm
    ]
    return fields.filter(field => field && field !== '-').length
  }

  const getBusinessInfoCount = (): number => {
    const info = businessInfo.value
    const fields = [info.scope, info.main, info.intro, info.history]
    return fields.filter(field => field && field !== '-').length
  }

  const getIpoInfoCount = (): number => {
    const info = ipoInfo.value
    const fields = [
      info.listDate, info.firstOpen, info.firstClose, info.issuePrice,
      info.faceValue, info.method, info.underwriter
    ]
    return fields.filter(field => field && field !== '-').length
  }

  return {
    activeCollapseItems,
    parsed,
    headerCompanyName,
    basicInfo,
    businessInfo,
    ipoInfo,
    getBasicInfoCount,
    getBusinessInfoCount,
    getIpoInfoCount
  }
}
