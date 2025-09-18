<template>
  <!-- 公司概况展示组件 -->
  <div class="company-overview">
    <!-- 基本资料 -->
    <el-collapse v-model="activeCollapseItems" class="overview-collapse">
      <el-collapse-item name="basic">
        <template #title>
          <div class="collapse-header">
            <el-icon class="header-icon"><Document /></el-icon>
            <span class="header-text">基本资料</span>
            <el-tag class="header-tag" type="primary" effect="dark" size="small">
              {{ getBasicInfoCount() }} 项
            </el-tag>
          </div>
        </template>
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="公司名称" min-width="120">{{ basicInfo.companyName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="英文名称" min-width="120">{{ basicInfo.englishName || '-' }}</el-descriptions-item>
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
      </el-collapse-item>

      <!-- 经营范围与简介 -->
      <el-collapse-item name="business">
        <template #title>
          <div class="collapse-header">
            <el-icon class="header-icon"><TrendCharts /></el-icon>
            <span class="header-text">经营范围与简介</span>
            <el-tag class="header-tag" type="success" effect="dark" size="small">
              {{ getBusinessInfoCount() }} 项
            </el-tag>
          </div>
        </template>
        <el-descriptions direction="vertical" :column="1" border size="small">
          <el-descriptions-item label="经营范围">{{ businessInfo.scope || '-' }}</el-descriptions-item>
          <el-descriptions-item label="主营业务">{{ businessInfo.main || '-' }}</el-descriptions-item>
          <el-descriptions-item label="公司简介">{{ businessInfo.intro || '-' }}</el-descriptions-item>
          <el-descriptions-item label="历史沿革">{{ businessInfo.history || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>

      <!-- 发行上市 -->
      <el-collapse-item name="ipo">
        <template #title>
          <div class="collapse-header">
            <el-icon class="header-icon"><Connection /></el-icon>
            <span class="header-text">发行上市</span>
            <el-tag class="header-tag" type="warning" effect="dark" size="small">
              {{ getIpoInfoCount() }} 项
            </el-tag>
          </div>
        </template>
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="上市日期">{{ ipoInfo.listDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行日期">{{ ipoInfo.onlineIssueDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="首发开盘价">{{ ipoInfo.firstOpen || '-' }}</el-descriptions-item>
          <el-descriptions-item label="首发收盘价">{{ ipoInfo.firstClose || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行价格">{{ ipoInfo.issuePrice || '-' }}</el-descriptions-item>
          <el-descriptions-item label="面值">{{ ipoInfo.faceValue || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行方式">{{ ipoInfo.method || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行数量">{{ issueVolume }}</el-descriptions-item>
          <el-descriptions-item label="发行总市值">{{ totalMv }}</el-descriptions-item>
          <el-descriptions-item label="发行费用">{{ ipoInfo.issueFee || '-' }}</el-descriptions-item>
          <el-descriptions-item label="募集资金净额">{{ ipoInfo.netProceeds || '-' }}</el-descriptions-item>
          <el-descriptions-item label="老股东配售数量">{{ ipoInfo.oldShareholderVolume || '-' }}</el-descriptions-item>
          <el-descriptions-item label="老股东配售比例">{{ ipoInfo.oldShareholderRatio || '-' }}</el-descriptions-item>
          <el-descriptions-item label="二级市场中签率">{{ ipoInfo.secondaryMarketRate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="网上超额认购倍数">{{ ipoInfo.onlineOversubscription || '-' }}</el-descriptions-item>
          <el-descriptions-item label="网下超额认购倍数">{{ ipoInfo.offlineOversubscription || '-' }}</el-descriptions-item>
          <el-descriptions-item label="网下有效申购股数">{{ ipoInfo.offlineValidVolume || '-' }}</el-descriptions-item>
          <el-descriptions-item label="网上发行股数">{{ ipoInfo.paidUpShares || '-' }}</el-descriptions-item>
          <el-descriptions-item label="放弃认购股数">{{ ipoInfo.abandonedShares || '-' }}</el-descriptions-item>
          <el-descriptions-item label="稀释市盈率">{{ ipoInfo.dilutedPe || '-' }}</el-descriptions-item>
          <el-descriptions-item label="加权市盈率">{{ ipoInfo.weightedPe || '-' }}</el-descriptions-item>
          <el-descriptions-item label="主承销商">{{ ipoInfo.underwriter || '-' }}</el-descriptions-item>
          <el-descriptions-item label="上市保荐人">{{ ipoInfo.sponsor || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>

      <!-- 关联企业 -->
      <el-collapse-item name="related">
        <template #title>
          <div class="collapse-header">
            <el-icon class="header-icon"><OfficeBuilding /></el-icon>
            <span class="header-text">关联企业</span>
            <el-tag class="header-tag" type="danger" effect="dark" size="small">
              {{ companies.length }} 家
            </el-tag>
          </div>
        </template>
        <div v-if="companies.length === 0">
          <el-alert title="未解析到关联企业，显示原始片段用于调试" type="warning" show-icon />
          <pre class="raw">{{ relatedPreview }}</pre>
        </div>
        <div v-else>
          <el-table :data="companies" border size="small">
            <el-table-column prop="date" label="截止日期" width="100" />
            <el-table-column prop="name" label="关联方名称" min-width="120" />
            <el-table-column prop="relationship" label="关联关系" width="90">
              <template #default="scope">
                <el-tag :type="tagType(scope.row.relationship)" size="small">{{ scope.row.relationship }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="ownership" label="所占比例(%)" width="100">
              <template #default="scope">
                {{ scope.row.ownership || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="investBegin" label="投资期初(元)" width="120" />
            <el-table-column prop="investEnd" label="投资期末(元)" width="120" />
            <el-table-column prop="business" label="主营业务" min-width="150" />
          </el-table>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { 
  OfficeBuilding, 
  Document, 
  TrendCharts, 
  Connection 
} from '@element-plus/icons-vue'
import { parseCompanyProfileContent, type ParsedProfile } from '../modules/market'

interface Props {
  content?: string
  symbol?: string
}

const props = withDefaults(defineProps<Props>(), {
  content: '',
  symbol: ''
})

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
</script>

<style scoped>
.company-overview {
  padding: 16px;
}

.overview-collapse {
  border: none;
}

.collapse-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 16px;
}

.header-text {
  font-weight: 500;
}

.header-tag {
  margin-left: auto;
}

.raw {
  white-space: pre-wrap;
  word-break: break-all;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.5;
  margin: 0;
}
</style>