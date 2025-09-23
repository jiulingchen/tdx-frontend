import { computed, ref, watch } from 'vue'
import { useCompanyProfileStore } from '../modules/market/companyProfileStore'
import { parseCompanyProfileContent, type ParsedProfile } from '../modules/market'
import type { BasicInfo, BusinessInfo, IpoInfo, RelatedCompany } from '../modules/market/companyProfile'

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

  const profile = computed(() => (props.symbol ? store.getCompanyProfile(props.symbol) : null))
  const parsed = computed<ParsedProfile>(() => {
    const result = parseCompanyProfileContent(profile.value?.content || '')
    return result
  })

  // 从首行头部提取名称兜底：例如 "◇000001 平安银行 更新日期：..."。以及英文名称兜底
  const headerCompanyName = computed(() => {
    const first = (profile.value?.content || '').split(/\r?\n/, 1)[0] || ''
    const m = first.match(/◇\s*\S+\s+([^\s]+)\s/)
    return m ? m[1].trim() : ''
  })
  
  // 添加公司名称的兜底逻辑
  const fallbackCompanyName = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/公司名称\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackEnglishName = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/英文名称\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackShortName = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/证券简称\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackIndustry = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/行业类别\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackRelatedIndices = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/相关指数\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackSecurityCategory = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/证券类别\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackFormerName = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/曾用简称\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackRelatedListing = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/关联上市\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackGeneralManager = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/总经理\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackSecuritiesRepresentative = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/证券事务代表\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackListDate = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/上市日期\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackFoundDate = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/成立日期\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackCapital = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/注册资本\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackLegal = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/法人代表\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackSecretary = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/公司董秘\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackPhone = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/联系电话\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackFax = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/传真\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackWebsite = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/公司网址\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackEmail = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/电子信箱\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackRegAddress = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/注册地址\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackOfficeAddress = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/办公地址\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackIpoMethod = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/发行方式\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackFaceValue = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/首发每股面值\(元\)\s*｜([^\r\n｜]+)/) || c.match(/每股面值\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackIssueVolume = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/首发发行量\(股\)\s*｜([^\r\n｜]+)/) || c.match(/发行量\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackIssuePrice = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/首发每股发行价\(元\)\s*｜([^\r\n｜]+)/) || c.match(/每股发行价\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })

  // 计算属性 - 基本信息
  const basicInfo = computed<BasicInfo>(() => {
    const basic = parsed.value?.basic || {}
    return {
      companyName: basic.companyName || headerCompanyName.value || fallbackCompanyName.value || '未知公司',
      englishName: basic.englishName || fallbackEnglishName.value || '',
      shortName: basic.shortName || fallbackShortName.value || '',
      formerName: basic.formerName || fallbackFormerName.value || '',
      relatedListing: basic.relatedListing || fallbackRelatedListing.value || '',
      code: basic.code || props.symbol || '',
      industry: basic.industry || fallbackIndustry.value || '',
      securityCategory: basic.securityCategory || fallbackSecurityCategory.value || '',
      relatedIndices: basic.relatedIndices || fallbackRelatedIndices.value || '',
      listDate: basic.listDate || fallbackListDate.value || '',
      foundDate: basic.foundDate || fallbackFoundDate.value || '',
      capital: basic.capital || fallbackCapital.value || '',
      legal: basic.legal || fallbackLegal.value || '',
      generalManager: basic.generalManager || fallbackGeneralManager.value || '',
      secretary: basic.secretary || fallbackSecretary.value || '',
      securitiesRepresentative: basic.securitiesRepresentative || fallbackSecuritiesRepresentative.value || '',
      phone: basic.phone || fallbackPhone.value || '',
      fax: basic.fax || fallbackFax.value || '',
      website: basic.website || fallbackWebsite.value || '',
      email: basic.email || fallbackEmail.value || '',
      regAddress: basic.regAddress || fallbackRegAddress.value || '',
      officeAddress: basic.officeAddress || fallbackOfficeAddress.value || '',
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

  // 计算属性 - IPO信息
  const ipoInfo = computed<IpoInfo>(() => {
    const ipo = parsed.value?.ipo || {}
    return {
      // 基本信息
      listDate: ipo.listDate || fallbackListDate.value || '',
      onlineIssueDate: ipo.onlineIssueDate || '',
      
      // 价格信息
      firstOpen: ipo.firstOpen || '',
      firstClose: ipo.firstClose || '',
      issuePrice: ipo.issuePrice || fallbackIssuePrice.value || '',
      faceValue: ipo.faceValue || fallbackFaceValue.value || '',
      
      // 发行信息
      method: ipo.method || fallbackIpoMethod.value || '',
      issueVolume: ipo.issueVolume || fallbackIssueVolume.value || '',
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
    const content = profile.value?.content || ''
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
