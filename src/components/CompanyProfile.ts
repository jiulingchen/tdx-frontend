import { computed, ref, watch } from 'vue'
import { useCompanyProfileStore } from '@/stores'
import { parseCompanyProfileContent, type ParsedProfile } from '@/modules/market'
import type { AxiosError } from 'axios'

// 将 Props 接口改为类型别名
export type Props = { 
  symbol?: string; 
  market?: 'SH' | 'SZ' 
}

// 为defaultProps添加明确的类型注解
export const defaultProps: Props = { 
  market: 'SZ' 
}

/**
 * 提取指定区间的文本内容
 * @param content 原始内容
 * @param startPattern 开始模式
 * @param endPattern 结束模式
 * @returns 提取的内容
 */
export function extractSection(content: string, startPattern: string, endPattern: string): string {
  const re = new RegExp(`${startPattern}\r?\n([\n\r\s\S]*?)(?=${endPattern})`, 'm')
  const m = content.match(re)
  return m ? m[1].trim() : ''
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

  // 从首行头部提取名称兜底：例如 “◇000001 平安银行 更新日期：...”。以及英文名称兜底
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
  
  const fallbackGeneralManager = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/(总 经 理|总经理)\s*｜([^\r\n｜]+)/)
    return m ? m[2].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackSecretary = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/(公司董秘|董事会秘书|公司秘书|董秘)\s*｜([^\r\n｜]+)/)
    return m ? m[2].trim().replace(/\s+/g, ' ') : ''
  })
  
  const fallbackSecuritiesRepresentative = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/证券事务代表\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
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

  // 添加证券简称的兜底逻辑
  const fallbackShortName = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/证券简称\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })

  // 添加曾用简称的兜底逻辑
  const fallbackFormerName = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/曾用简称\s*｜([^\r\n｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })

  // 添加关联上市的兜底逻辑
  const fallbackRelatedListing = computed(() => {
    const c = profile.value?.content || ''
    const m = c.match(/关联上市\s*[|｜]\s*([^\r\n|｜]+)/)
    return m ? m[1].trim().replace(/\s+/g, ' ') : ''
  })

  // 计算属性 - 基本信息
  const basicInfo = computed(() => ({
    companyName: parsed.value?.basic?.companyName || fallbackCompanyName.value || headerCompanyName.value || '-',
    englishName: parsed.value?.basic?.englishName || fallbackEnglishName.value || '-',
    shortName: parsed.value?.basic?.shortName || fallbackShortName.value || '-',  // 添加兜底逻辑
    formerName: parsed.value?.basic?.formerName || fallbackFormerName.value || '',  // 添加曾用简称字段，无数据时返回空字符串
    relatedListing: parsed.value?.basic?.relatedListing || fallbackRelatedListing.value || '',  // 添加关联上市字段，无数据时返回空字符串
    code: parsed.value?.basic?.code || props.symbol || '-',
    industry: parsed.value?.basic?.industry || fallbackIndustry.value || '-',
    securityCategory: parsed.value?.basic?.securityCategory || fallbackSecurityCategory.value || '',  // 添加证券类别字段，无数据时返回空字符串
    relatedIndices: parsed.value?.basic?.relatedIndices || fallbackRelatedIndices.value || '',  // 添加相关指数字段，无数据时返回空字符串
    listDate: parsed.value?.basic?.listDate || fallbackListDate.value || '-',
    foundDate: parsed.value?.basic?.foundDate || fallbackFoundDate.value || '-',
    capital: parsed.value?.basic?.capital || fallbackCapital.value || '-',
    legal: parsed.value?.basic?.legal || fallbackLegal.value || '-',
    generalManager: parsed.value?.basic?.generalManager || fallbackGeneralManager.value || '',  // 添加总经理字段，无数据时返回空字符串
    secretary: parsed.value?.basic?.secretary || fallbackSecretary.value || '-',
    securitiesRepresentative: parsed.value?.basic?.securitiesRepresentative || fallbackSecuritiesRepresentative.value || '',  // 添加证券事务代表字段，无数据时返回空字符串
    phone: parsed.value?.basic?.phone || fallbackPhone.value || '-',
    fax: parsed.value?.basic?.fax || fallbackFax.value || '-',
    website: parsed.value?.basic?.website || fallbackWebsite.value || '-',
    email: parsed.value?.basic?.email || fallbackEmail.value || '-',
    regAddress: parsed.value?.basic?.regAddress || fallbackRegAddress.value || '-',
    officeAddress: parsed.value?.basic?.officeAddress || fallbackOfficeAddress.value || '-',
    auditFirm: parsed.value?.basic?.auditFirm || fallbackAuditFirm.value || '-'
  }))

  // 计算属性 - 经营信息
  const businessInfo = computed(() => {
    const scope = parsed.value?.business?.scope || '-'
    const main = parsed.value?.business?.main || '-'
    const intro = parsed.value?.business?.intro || '-'
    const history = parsed.value?.business?.history || '-'
    
    const result = { scope, main, intro, history }
    
    // 确保返回完整的数据对象
    return result
  })

  // 计算属性 - IPO信息
  const ipoInfo = computed(() => ({
    listDate: parsed.value?.ipo?.listDate || fallbackListDate.value || '-',
    firstOpen: parsed.value?.ipo?.firstOpen || '-',
    firstClose: parsed.value?.ipo?.firstClose || '-',
    issuePrice: parsed.value?.ipo?.issuePrice || '-',
    faceValue: parsed.value?.ipo?.faceValue || '-',
    method: parsed.value?.ipo?.method || '-',
    underwriter: parsed.value?.ipo?.underwriter || '-',
    issueVolume: parsed.value?.ipo?.issueVolume || '-',
    totalMv: parsed.value?.ipo?.totalMv || '-'
  }))

  // IPO视图信息（格式化）
  const ipoView = computed(() => {
    const info = ipoInfo.value
    // 解析发行量中的数字部分
    let volumeNumber = 0
    if (info.issueVolume && info.issueVolume !== '-') {
      const match = info.issueVolume.match(/([\d.]+)/)
      if (match) {
        volumeNumber = parseFloat(match[1])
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
      // 检查是否是取消的请求，如果是则不显示错误
      if (err?.code === 'ERR_CANCELED' || (err?.message && err.message.includes('canceled'))) {
        // 请求被取消是正常行为，不显示错误
        return
      }
      error.value = err.message || '获取公司信息失败'
    } finally {
      loading.value = false
    }
  }

  /**
   * 格式化URL
   * @param url 原始URL
   * @returns 格式化后的URL
   */
  const formatUrl = (url: string): string => {
    if (!url) return ''
    return /^https?:\/\//i.test(url) ? url : `http://${url}`
  }

  /**
   * 根据关系类型返回标签类型
   * @param relationship 关系类型
   * @returns Element Plus标签类型
   */
  const tagType = (relationship: string): 'success' | 'warning' | 'danger' | 'info' | 'primary' => {
    if (!relationship) return 'info'
    if (relationship.includes('控股') || relationship.includes('母公司')) return 'success'
    if (relationship.includes('参股') || relationship.includes('子公司')) return 'warning'
    if (relationship.includes('兄弟')) return 'primary'
    return 'info'
  }

  // 监听器
  watch(() => props.symbol, (newSymbol) => {
    if (newSymbol) {
      refresh()
    }
  })

  // 添加原始内容计算属性
  const rawContent = computed(() => profile.value?.content || '')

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
    tagType,
    rawContent // 添加 rawContent 到返回的对象中
  }
}