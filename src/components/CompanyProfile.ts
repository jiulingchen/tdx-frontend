import { computed, ref, watch } from 'vue'
import { useCompanyProfileStore } from '../stores/companyProfileStore'
import { parseCompanyProfileContent, type ParsedProfile } from '../utils/companyProfileParser'

// 将 Props 接口改为类型别名
export type Props = { 
  symbol?: string; 
  market?: 'SH' | 'SZ' 
}

// 为defaultProps添加明确的类型注解
export const defaultProps: Props = { 
  market: 'SZ' 
}

export function extractSection(content: string, startPattern: string, endPattern: string): string {
  const re = new RegExp(`${startPattern}\r?\n([\n\r\s\S]*?)(?=${endPattern})`, 'm')
  const m = content.match(re)
  return m ? m[1].trim() : ''
}

export const useCompanyProfile = (props: Props) => {
  const store = useCompanyProfileStore()
  const loading = ref(false)
  const error = ref<string | null>(null)

  const profile = computed(() => (props.symbol ? store.getCompanyProfile(props.symbol) : null))
  const parsed = computed<ParsedProfile>(() => parseCompanyProfileContent(profile.value?.content || ''))

  // 从首行头部提取名称兜底：例如 “◇000001 平安银行 更新日期：...”。以及英文名称兜底
  const headerCompanyName = computed(() => {
    const first = (profile.value?.content || '').split(/\r?\n/, 1)[0] || ''
    const m = first.match(/◇\s*\S+\s+([^\s]+)\s/)
    return m ? m[1].trim() : ''
  })
  
  const fallbackEnglishName = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/英文名称\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackIndustry = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/行业类别\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackListDate = computed(() => {
    const fromIpo = parsed.value?.ipo?.listDate || ''
    if (fromIpo) return fromIpo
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
    const m = c.match(/(公司董秘|董事会秘书|公司秘书|董秘)\s*｜([^\r\n｜]+)/)
    return m ? m[2].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackPhone = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/(联系电话|电话)\s*｜([^\r\n｜]+)/)
    return m ? m[2].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackFax = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/(传真|传\s*真)\s*｜([^\r\n｜]+)/)
    return m ? m[2].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackWebsite = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/(公司网址|公司网站|网址|网站)\s*｜([^\r\n｜]+)/)
    const raw = m ? m[2].trim().replace(/\s+/g, ' ') : ''
    if (!raw) return ''
    return /^https?:\/\//i.test(raw) ? raw : `http://${raw}`
  })
  
  const fallbackEmail = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/(电子信箱|电子邮箱|邮箱|email|Email|E-mail)\s*｜([^\r\n｜]+)/)
    return m ? m[2].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackRegAddress = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/(注册地址|注册地|注册地点|住址)\s*｜([^\r\n｜]+)/)
    return m ? m[2].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackOfficeAddress = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/(办公地址|办公地点|办公地)\s*｜([^\r\n｜]+)/)
    return m ? m[2].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackAuditFirm = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/(会计事务所|审计机构|会计师事务所)\s*｜([^\r\n｜]+)/)
    return m ? m[2].trim().replace(/\s+/g, ' ') : ''
  })

  // 计算属性 - 基本信息
  const basicInfo = computed(() => ({
    companyName: parsed.value?.basic?.companyName || headerCompanyName.value || '-',
    englishName: parsed.value?.basic?.englishName || fallbackEnglishName.value || '-',
    shortName: parsed.value?.basic?.shortName || '-',
    code: parsed.value?.basic?.code || props.symbol || '-',
    industry: parsed.value?.basic?.industry || fallbackIndustry.value || '-',
    listDate: parsed.value?.basic?.listDate || fallbackListDate.value || '-',
    foundDate: parsed.value?.basic?.foundDate || fallbackFoundDate.value || '-',
    capital: parsed.value?.basic?.capital || fallbackCapital.value || '-',
    legal: parsed.value?.basic?.legal || fallbackLegal.value || '-',
    secretary: parsed.value?.basic?.secretary || fallbackSecretary.value || '-',
    phone: parsed.value?.basic?.phone || fallbackPhone.value || '-',
    fax: parsed.value?.basic?.fax || fallbackFax.value || '-',
    website: parsed.value?.basic?.website || fallbackWebsite.value || '-',
    email: parsed.value?.basic?.email || fallbackEmail.value || '-',
    regAddress: parsed.value?.basic?.regAddress || fallbackRegAddress.value || '-',
    officeAddress: parsed.value?.basic?.officeAddress || fallbackOfficeAddress.value || '-',
    auditFirm: parsed.value?.basic?.auditFirm || fallbackAuditFirm.value || '-'
  }))

  // 计算属性 - 经营信息
  const businessInfo = computed(() => ({
    scope: parsed.value?.business?.scope || '-',
    main: parsed.value?.business?.main || '-',
    intro: parsed.value?.business?.intro || '-',
    history: parsed.value?.business?.history || '-'
  }))

  // 计算属性 - IPO信息
  const ipoInfo = computed(() => ({
    listDate: parsed.value?.ipo?.listDate || fallbackListDate.value || '-',
    firstOpen: parsed.value?.ipo?.firstOpen || '-',
    firstClose: parsed.value?.ipo?.firstClose || '-',
    issuePrice: parsed.value?.ipo?.issuePrice || '-',
    faceValue: parsed.value?.ipo?.faceValue || '-',
    method: parsed.value?.ipo?.method || '-',
    underwriter: parsed.value?.ipo?.underwriter || '-'
  }))

  // IPO视图信息（格式化）
  const ipoView = computed(() => {
    const info = ipoInfo.value
    return {
      issueVolume: info.issuePrice && info.issuePrice !== '-' && parsed.value?.ipo?.issueVolume 
        ? `${(parseFloat(parsed.value.ipo.issueVolume) / 10000).toFixed(2)}万` 
        : '-',
      totalMv: info.issuePrice && info.issuePrice !== '-' && parsed.value?.ipo?.issueVolume
        ? `${(parseFloat(info.issuePrice) * parseFloat(parsed.value.ipo.issueVolume) / 100000000).toFixed(2)}亿`
        : '-'
    }
  })

  // 关联企业
  const companies = computed(() => parsed.value?.related || [])
  
  const relatedSectionPreview = computed(() => {
    if (!profile.value?.content) return ''
    const lines = profile.value.content.split(/\r?\n/)
    const start = lines.findIndex((line: string) => line.includes('关联企业') || line.includes('关联方'))
    if (start === -1) return ''
    return lines.slice(start, start + 15).join('\n')
  })

  // 方法
  const refresh = async () => {
    if (!props.symbol) return
    try {
      loading.value = true
      error.value = null
      await store.fetchCompanyProfile(props.symbol, props.market)
    } catch (err: any) {
      error.value = err.message || '获取公司信息失败'
    } finally {
      loading.value = false
    }
  }

  const formatUrl = (url: string): string => {
    if (!url) return ''
    return /^https?:\/\//i.test(url) ? url : `http://${url}`
  }

  const tagType = (relationship: string): 'success' | 'warning' | 'danger' | 'info' | '' => {
    if (!relationship) return ''
    if (relationship.includes('控股') || relationship.includes('母公司')) return 'success'
    if (relationship.includes('参股') || relationship.includes('子公司')) return 'warning'
    if (relationship.includes('兄弟')) return 'info'
    return ''
  }

  // 监听器
  watch(() => props.symbol, (newSymbol) => {
    if (newSymbol) {
      refresh()
    }
  })

  return {
    loading,
    error,
    profile,
    parsed,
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