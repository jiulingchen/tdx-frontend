<template>
  <el-card class="company-profile-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span>公司基本信息</span>
        <div>
          <el-tag size="small" v-if="symbol">{{ symbol }} · {{ market }}</el-tag>
          <el-button size="small" type="primary" @click="refresh" :loading="loading" style="margin-left:8px;">刷新</el-button>
        </div>
      </div>
    </template>

    <div v-if="!symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center"><el-skeleton :rows="6" animated /></div>
      <div v-else-if="error" class="center"><el-alert :title="error" type="error" show-icon /></div>

      <!-- 基本资料 -->
      <el-descriptions title="基本资料" :column="2" border style="margin-bottom:12px;">
        <el-descriptions-item label="公司名称" :span="2">{{ basicInfo.companyName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="英文名称" :span="2">{{ basicInfo.englishName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="证券简称">{{ basicInfo.shortName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="证券代码">{{ basicInfo.code || '-' }}</el-descriptions-item>
        <el-descriptions-item label="行业类别" :span="2">{{ basicInfo.industry || '-' }}</el-descriptions-item>
        <el-descriptions-item label="上市日期">{{ basicInfo.listDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="成立日期">{{ basicInfo.foundDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="注册资本" :span="2">{{ basicInfo.capital || '-' }}</el-descriptions-item>
        <el-descriptions-item label="法人代表">{{ basicInfo.legal || '-' }}</el-descriptions-item>
        <el-descriptions-item label="公司董秘">{{ basicInfo.secretary || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ basicInfo.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="传真">{{ basicInfo.fax || '-' }}</el-descriptions-item>
        <el-descriptions-item label="公司网址" :span="2">
          <el-link v-if="basicInfo.website" :href="formatUrl(basicInfo.website)" target="_blank">{{ basicInfo.website }}</el-link>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="电子信箱" :span="2">{{ basicInfo.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="注册地址" :span="2">{{ basicInfo.regAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="办公地址" :span="2">{{ basicInfo.officeAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="会计事务所" :span="2">{{ basicInfo.auditFirm || '-' }}</el-descriptions-item>
      </el-descriptions>

      <!-- 经营范围与简介 -->
      <el-descriptions title="经营与简介" :column="1" border style="margin-bottom:12px;">
        <el-descriptions-item label="经营范围">
          <div class="block-pre">{{ businessInfo.scope || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="主营业务">
          <div class="block-pre">{{ businessInfo.main || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="公司简介">
          <div class="block-pre">{{ businessInfo.intro || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="历史介绍">
          <div class="block-pre">{{ businessInfo.history || '-' }}</div>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 发行上市（关键字段） -->
      <el-descriptions title="发行上市" :column="2" border style="margin-bottom:12px;">
        <el-descriptions-item label="上市日期">{{ ipoInfo.listDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="首日开盘价(元)">{{ ipoInfo.firstOpen || '-' }}</el-descriptions-item>
        <el-descriptions-item label="首日收盘价(元)">{{ ipoInfo.firstClose || '-' }}</el-descriptions-item>
        <el-descriptions-item label="首发发行量(股)">{{ ipoView.issueVolume || '-' }}</el-descriptions-item>
        <el-descriptions-item label="首发发行价(元)">{{ ipoInfo.issuePrice || '-' }}</el-descriptions-item>
        <el-descriptions-item label="首发面值(元)">{{ ipoInfo.faceValue || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发行方式" :span="2">{{ ipoInfo.method || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发行总市值(元)" :span="2">{{ ipoView.totalMv || '-' }}</el-descriptions-item>
        <el-descriptions-item label="主承销商" :span="2">{{ ipoInfo.underwriter || '-' }}</el-descriptions-item>
      </el-descriptions>

      <!-- 关联企业 -->
      <div class="related-wrap">
        <el-divider content-position="left">关联企业</el-divider>
        <div v-if="companies.length === 0">
          <el-alert title="未解析到关联企业，显示原始片段用于调试" type="warning" show-icon />
          <pre class="raw">{{ relatedSectionPreview }}</pre>
        </div>
        <div v-else>
          <el-timeline>
            <el-timeline-item v-for="(c, i) in companies" :key="i" :timestamp="c.date" placement="top">
              <el-card>
                <div class="row"><span class="label">名称</span><span class="val name">{{ c.name }}</span></div>
                <div class="row"><span class="label">关联关系</span><el-tag :type="tagType(c.relationship)" size="small">{{ c.relationship }}</el-tag></div>
                <div class="row"><span class="label">持股比例</span><span class="val">{{ c.ownership || '-' }}</span></div>
                <div class="row"><span class="label">投资期初</span><span class="val">{{ c.investBegin || '-' }}</span></div>
                <div class="row"><span class="label">投资期末</span><span class="val">{{ c.investEnd || '-' }}</span></div>
                <div class="row"><span class="label">主营业务</span><span class="val">{{ c.business || '-' }}</span></div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useMarketStore } from '../stores/market'
import { parseCompanyProfileContent, type ParsedProfile } from '../utils/companyProfileParser'

interface Props { symbol?: string; market?: 'SH' | 'SZ' }
const props = withDefaults(defineProps<Props>(), { market: 'SZ' })

const store = useMarketStore()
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

// 使用解析结果渲染（带兜底）
const basicInfo = computed(() => {
  const b = parsed.value.basic
  const backendSymbol = (profile.value as any)?.symbol as string | undefined
  return {
    ...b,
    companyName: b.companyName || headerCompanyName.value,
    shortName: b.shortName || headerCompanyName.value,
    englishName: b.englishName || fallbackEnglishName.value,
    code: b.code || backendSymbol || (props.symbol ?? ''),
    industry: b.industry || fallbackIndustry.value,
    listDate: b.listDate || fallbackListDate.value,
    foundDate: b.foundDate || fallbackFoundDate.value,
    capital: b.capital || fallbackCapital.value,
    legal: b.legal || fallbackLegal.value,
    secretary: b.secretary || fallbackSecretary.value,
    phone: b.phone || fallbackPhone.value,
    fax: b.fax || fallbackFax.value,
    website: b.website || fallbackWebsite.value,
    email: b.email || fallbackEmail.value,
    regAddress: b.regAddress || fallbackRegAddress.value,
    officeAddress: b.officeAddress || fallbackOfficeAddress.value,
    auditFirm: b.auditFirm || fallbackAuditFirm.value
  }
})
const businessInfo = computed(() => parsed.value.business)
const ipoInfo = computed(() => parsed.value.ipo)
const companies = computed(() => parsed.value.related)

function formatThousands(raw: string): string {
  const s = (raw || '').toString().trim()
  if (!s) return ''
  const m = s.match(/^-?\d+(?:\.\d+)?$/)
  if (!m) return s
  const negative = s.startsWith('-')
  const [intPart, decPart] = (negative ? s.slice(1) : s).split('.')
  const x = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return negative ? (decPart ? `-${x}.${decPart}` : `-${x}`) : (decPart ? `${x}.${decPart}` : x)
}

function toNumber(s: any): number {
  if (s == null) return NaN
  const v = String(s).replace(/,/g, '').trim()
  const n = Number(v)
  return Number.isFinite(n) ? n : NaN
}

function parseCnNumberBase(raw: any): number {
  // 解析包含 万/亿/元/股 的数字，输出为基准单位数值（不关心具体量纲）
  if (raw == null) return NaN
  const s = String(raw).trim()
  if (!s) return NaN
  const m = s.match(/(-?[\d,.]+)(?:\s*)(万亿|亿元|亿股|亿元人民币|亿|万股|万元|万)?(?:元|股)?/)
  if (!m) {
    return toNumber(s)
  }
  const num = toNumber(m[1])
  if (!Number.isFinite(num)) return NaN
  const unit = m[2] || ''
  if (!unit) return num
  if (unit.includes('万亿')) return num * 1e12
  if (unit.includes('亿')) return num * 1e8
  if (unit.includes('万')) return num * 1e4
  return num
}

function formatWan(valueShares: number): string {
  if (!Number.isFinite(valueShares)) return ''
  if (Math.abs(valueShares) >= 10000) {
    const wan = valueShares / 10000
    const str = String(wan)
    // keep up to 4 decimals, then trim trailing zeros
    const [i, d] = str.includes('.') ? str.split('.') : [str, '']
    const dec = d ? d.slice(0, 4).replace(/0+$/g, '') : ''
    const core = dec ? `${i}.${dec}` : i
    return `${formatThousands(core)}万`
  }
  return formatThousands(String(Math.round(valueShares)))
}

const ipoView = computed(() => {
  const i = ipoInfo.value || ({} as any)
  // 绝对股数优先
  let absShares = toNumber(i.issueVolumeAbs)
  // 如无绝对值，则根据原值与单位折算
  if (!Number.isFinite(absShares)) {
    const unit = (i.issueVolumeUnit || '').toString()
    const base = parseCnNumberBase(i.issueVolume)
    if (Number.isFinite(base)) {
      if (unit.includes('亿')) absShares = base * 100000000
      else if (unit.includes('万')) absShares = base * 10000
      else absShares = base
    }
  }
  // 再无，则用 总市值/发行价 反推（总市值可能带 万/亿 单位）
  if (!Number.isFinite(absShares)) {
    const totalMv = parseCnNumberBase(i.totalMv)
    const issuePrice = parseCnNumberBase(i.issuePrice)
    if (Number.isFinite(totalMv) && Number.isFinite(issuePrice) && issuePrice !== 0) {
      absShares = totalMv / issuePrice
    }
  }
  const issueVolumeDisplay = Number.isFinite(absShares) ? formatWan(Math.round(absShares)) : ''
  return {
    ...i,
    issueVolume: issueVolumeDisplay,
    totalMv: formatThousands(i.totalMv || ''),
  }
})

async function refresh() {
  if (!props.symbol) return
  loading.value = true
  error.value = null
  try {
    await store.fetchCompanyProfile(props.symbol, props.market)
  } catch (e: any) {
    error.value = e?.message || '获取公司信息失败'
  } finally {
    loading.value = false
  }
}

watch(() => props.symbol, (s) => { if (s) void refresh() }, { immediate: true })

// 关联企业片段预览供调试
const relatedSectionPreview = computed(() => {
  const content = profile.value?.content || ''
  const m = content.match(/^【4\.关联企业】\r?\n([\s\S]*?)(?=^【\d+\.|\Z)/m)
  const s = m ? m[1].trim() : ''
  return s ? (s.length > 1200 ? s.slice(0, 1200) + '\n…' : s) : '（未截取到关联企业片段）'
})

function tagType(rel: string): 'success' | 'warning' | 'danger' | 'info' {
  if (rel.includes('子公司')) return 'success'
  if (rel.includes('控股') || rel.includes('股东')) return 'danger'
  if (rel.includes('参股')) return 'warning'
  return 'info'
}

function formatUrl(url: string): string {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  return `http://${url}`
}
</script>

<style scoped>
.company-profile-card { border-left: 4px solid #409eff; }
.card-header { display:flex; align-items:center; justify-content:space-between; }
.center { padding: 20px; text-align: center; }
.related-wrap { padding: 12px; }
.row { display:flex; gap:10px; margin: 6px 0; align-items:center; }
.label { width: 80px; color:#666; }
.val { color:#333; }
.name { color:#1677ff; font-weight:600; }
.raw { margin-top: 10px; max-height: 260px; overflow:auto; background:#f8f9fa; padding:10px; border:1px solid #e5e7eb; border-radius:6px; white-space:pre-wrap; }
.block-pre { line-height: 1.6; white-space: pre-wrap; word-break: break-word; background:#f8f9fa; padding:8px; border:1px solid #e5e7eb; border-radius:6px; }
</style>
