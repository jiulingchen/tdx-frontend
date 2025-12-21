import {computed, ref} from 'vue'
import {useCompanyProfileStore} from './companyProfileStore'
import {parseCompanyProfileContentOptimized} from './companyProfileParser'

// Type definitions
export interface BasicInfo {
  companyName: string
  englishName: string
  shortName: string
  formerName: string
  relatedListing: string
  code: string
  industry: string
  securityCategory: string
  relatedIndices: string
  listDate: string
  foundDate: string
  capital: string
  legal: string
  generalManager: string
  secretary: string
  securitiesRepresentative: string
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
  issueVolumeUnit: string
  issueVolumeAbs: string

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
  date?: string
  name: string
  relationship: string
  ownership?: string
  investBegin?: string
  investEnd?: string
  business?: string
  description?: string
}

export interface ParsedProfile {
  basic: BasicInfo
  business: BusinessInfo
  ipo: IpoInfo
  related: RelatedCompany[]
}

export interface Props {
  symbol?: string
  market?: 'SH' | 'SZ'
}

export const defaultProps: Props = {
  symbol: '',
  market: 'SZ'
}

/**
 * 公司概况信息处理Hook
 * @param props 组件属性
 * @returns 公司概况相关信息
 */
export const useCompanyProfile = (props: Props) => {
  const store = useCompanyProfileStore()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 使用shallowRef优化大对象响应式
  const profile = computed(() => (props.symbol ? store.getCompanyProfile(props.symbol) : null))
  
  // 优化的解析函数，使用缓存和性能监控
  const parsed = computed(() => {
    // 注意：profile.value 是包含 data 字段的响应对象，实际内容在 data.content 中
    const content = profile.value?.data?.content || profile.value?.content || ''
    if (!content) {
      return {
        basic: createEmptyBasic(),
        business: createEmptyBusiness(),
        ipo: createEmptyIpo(),
        related: []
      }
    }
    return parseCompanyProfileContentOptimized(content)
  })

  // 从首行头部提取名称兜底
  const headerCompanyName = computed(() => {
    const content = profile.value?.data?.content || profile.value?.content || ''
    const first = content.split(/\r?\n/, 1)[0] || ''
    const m = first.match(/◇\s*\S+\s+([^\s]+)\s/)
    return m ? m[1].trim() : ''
  })

  // 计算属性 - 基本信息（优化版）
  const basicInfo = computed<BasicInfo>(() => {
    const basic = parsed.value?.basic || {}
    return {
      companyName: basic.companyName || headerCompanyName.value || '未知公司',
      englishName: basic.englishName || '',
      shortName: basic.shortName || '',
      formerName: basic.formerName || '',
      relatedListing: basic.relatedListing || '',
      code: basic.code || props.symbol || '',
      industry: basic.industry || '',
      securityCategory: basic.securityCategory || '',
      relatedIndices: basic.relatedIndices || '',
      listDate: basic.listDate || '',
      foundDate: basic.foundDate || '',
      capital: basic.capital || '',
      legal: basic.legal || '',
      generalManager: basic.generalManager || '',
      secretary: basic.secretary || '',
      securitiesRepresentative: basic.securitiesRepresentative || '',
      phone: basic.phone || '',
      fax: basic.fax || '',
      website: basic.website || '',
      email: basic.email || '',
      regAddress: basic.regAddress || '',
      officeAddress: basic.officeAddress || '',
      auditFirm: basic.auditFirm || ''
    }
  })

  // 计算属性 - 经营信息
  const businessInfo = computed<BusinessInfo>(() => {
    const business = parsed.value?.business || {}
    return {
      scope: business.scope || '',
      main: business.main || '',
      intro: business.intro || '',
      history: business.history || ''
    }
  })

  // 计算属性 - IPO信息（优化版）
  const ipoInfo = computed<IpoInfo>(() => {
    const ipo = parsed.value?.ipo || {}
    return {
      // 基本信息
      listDate: ipo.listDate || '',
      onlineIssueDate: ipo.onlineIssueDate || '',

      // 价格信息
      firstOpen: ipo.firstOpen || '',
      firstClose: ipo.firstClose || '',
      issuePrice: ipo.issuePrice || '',
      faceValue: ipo.faceValue || '',

      // 发行信息
      method: ipo.method || '',
      issueVolume: ipo.issueVolume || '',
      issueVolumeUnit: ipo.issueVolumeUnit || '股',
      issueVolumeAbs: ipo.issueVolumeAbs || '',

      // 资金信息
      totalMv: ipo.totalMv || '',
      issueFee: ipo.issueFee || '',
      netProceeds: ipo.netProceeds || '',

      // 股东信息
      oldShareholderVolume: ipo.oldShareholderVolume || '',
      oldShareholderRatio: ipo.oldShareholderRatio || '',

      // 中签率信息
      secondaryMarketRate: ipo.secondaryMarketRate || '',

      // 认购信息
      onlineOversubscription: ipo.onlineOversubscription || '',
      offlineOversubscription: ipo.offlineOversubscription || '',
      offlineValidVolume: ipo.offlineValidVolume || '',
      paidUpShares: ipo.paidUpShares || '',
      abandonedShares: ipo.abandonedShares || '',

      // 市盈率信息
      dilutedPe: ipo.dilutedPe || '',
      weightedPe: ipo.weightedPe || '',

      // 机构信息
      underwriter: ipo.underwriter || '',
      sponsor: ipo.sponsor || ''
    }
  })

  // IPO视图信息（格式化）
  const ipoView = computed(() => {
    const info = ipoInfo.value
    // 解析发行量中的数字部分
    let volumeNumber = 0
    if (info.issueVolume && info.issueVolume !== '-') {
      const match = info.issueVolume.match(/([\d.]+)/)
      if (match) {
        volumeNumber = parseFloat(match[1] || "0")
        // 根据单位调整数值
        if (info.issueVolume.includes('亿')) {
          volumeNumber *= 100000000
        } else if (info.issueVolume.includes('万')) {
          volumeNumber *= 10000
        }
      }
    }

    // 计算总市值
    let totalMv = '-'
    if (info.issuePrice && info.issuePrice !== '-' && volumeNumber > 0) {
      const price = parseFloat(info.issuePrice)
      if (!isNaN(price)) {
        const mv = price * volumeNumber
        totalMv = `${(mv / 100000000).toFixed(2)}亿`
      }
    }

    return {
      issueVolume: info.issueVolume || '-',
      totalMv
    }
  })

  // 关联企业
  const companies = computed<RelatedCompany[]>(() => {
    return parsed.value?.related || []
  })

  // 关联企业原始内容（用于调试）
  const relatedSectionPreview = computed(() => {
    const content = profile.value?.data?.content || profile.value?.content || ''
    const lines = content.split(/\r\n|\n/)
    let startIndex = -1
    let endIndex = -1

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('【4.关联企业】') || lines[i].includes('4.关联企业】')) {
        startIndex = i
        break
      }
    }

    if (startIndex === -1) return ''

    for (let i = startIndex + 1; i < lines.length; i++) {
      if (lines[i].match(/^【\d+\./) || lines[i].match(/^\d+\./)) {
        endIndex = i
        break
      }
    }

    if (endIndex === -1) endIndex = lines.length

    return lines.slice(startIndex, endIndex).join('\n')
  })

  // 刷新数据
  const refresh = async () => {
    if (!props.symbol) return

    loading.value = true
    error.value = null

    try {
      await store.fetchCompanyProfile(props.symbol, props.market)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取数据失败'
    } finally {
      loading.value = false
    }
  }

  // 格式化URL
  const formatUrl = (url: string) => {
    if (!url) return ''
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url
    }
    return `https://${url}`
  }

  // 标签类型
  const tagType = computed(() => {
    const industry = basicInfo.value.industry
    if (industry.includes('银行')) return 'success'
    if (industry.includes('保险')) return 'warning'
    if (industry.includes('证券')) return 'danger'
    return 'primary'
  })

  return {
    loading,
    error,
    basicInfo,
    businessInfo,
    ipoInfo,
    ipoView,
    companies,
    relatedSectionPreview,
    refresh,
    formatUrl,
    tagType
  }
}

/**
 * 创建空的基本信息对象
 */
function createEmptyBasic() {
  return {
    companyName: '',
    englishName: '',
    shortName: '',
    formerName: '',
    relatedListing: '',
    code: '',
    industry: '',
    securityCategory: '',
    relatedIndices: '',
    listDate: '',
    foundDate: '',
    capital: '',
    legal: '',
    generalManager: '',
    secretary: '',
    securitiesRepresentative: '',
    phone: '',
    fax: '',
    website: '',
    email: '',
    regAddress: '',
    officeAddress: '',
    auditFirm: ''
  }
}

/**
 * 创建空的经营信息对象
 */
function createEmptyBusiness() {
  return {
    scope: '',
    main: '',
    intro: '',
    history: ''
  }
}

/**
 * 创建空的IPO信息对象
 */
function createEmptyIpo() {
  return {
    listDate: '',
    onlineIssueDate: '',
    firstOpen: '',
    firstClose: '',
    issuePrice: '',
    faceValue: '',
    method: '',
    issueVolume: '',
    issueVolumeUnit: '',
    issueVolumeAbs: '',
    totalMv: '',
    issueFee: '',
    netProceeds: '',
    oldShareholderVolume: '',
    oldShareholderRatio: '',
    secondaryMarketRate: '',
    onlineOversubscription: '',
    offlineOversubscription: '',
    offlineValidVolume: '',
    paidUpShares: '',
    abandonedShares: '',
    dilutedPe: '',
    weightedPe: '',
    underwriter: '',
    sponsor: ''
  }
}