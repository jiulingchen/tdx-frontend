<template>
  <el-card class="company-profile-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span>{{ basicInfo.companyName || '公司基本信息' }}</span>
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
      <div class="basic-wrap">
        <div class="basic-header" @click="toggleBasicCollapse">
          <div class="header-left">
            <el-icon class="header-icon"><Document /></el-icon>
            <span class="header-text">基本资料</span>
            <el-tag v-if="hasBasicData" class="header-tag" type="primary" size="small">
              {{ getBasicDataCount() }} 项
            </el-tag>
          </div>
          <el-icon class="collapse-icon" :class="{ 'collapsed': isBasicCollapsed }">
            <ArrowDown />
          </el-icon>
        </div>
        <div v-show="!isBasicCollapsed" class="basic-content">
          <el-descriptions :column="2" border style="margin-bottom:16px;">
            <el-descriptions-item label="公司名称" :span="2">{{ basicInfo.companyName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="英文名称" :span="2">{{ basicInfo.englishName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="证券简称">{{ basicInfo.shortName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="证券代码">{{ basicInfo.code || '-' }}</el-descriptions-item>
            <el-descriptions-item label="关联上市" :span="2">{{ basicInfo.relatedListing || '-' }}</el-descriptions-item>
            <el-descriptions-item label="行业类别" :span="2">{{ basicInfo.industry || '-' }}</el-descriptions-item>
            <el-descriptions-item label="上市日期">{{ basicInfo.listDate || '-' }}</el-descriptions-item>
            <el-descriptions-item label="成立日期">{{ basicInfo.foundDate || '-' }}</el-descriptions-item>
            <el-descriptions-item label="注册资本" :span="2">{{ basicInfo.capital || '-' }}</el-descriptions-item>
            <el-descriptions-item label="法人代表">{{ basicInfo.legal || '-' }}</el-descriptions-item>
            <el-descriptions-item label="公司董秘">{{ basicInfo.secretary || '-' }}</el-descriptions-item>
            <el-descriptions-item label="证券事务代表">{{ basicInfo.securitiesRepresentative || '-' }}</el-descriptions-item>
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
        </div>
      </div>

      <!-- 经营范围与简介 -->
      <div class="business-wrap">
        <div class="business-header" @click="toggleBusinessCollapse">
          <div class="header-left">
            <el-icon class="header-icon"><TrendCharts /></el-icon>
            <span class="header-text">经营与简介</span>
            <el-tag v-if="hasBusinessData" class="header-tag" type="success" size="small">
              {{ getBusinessDataCount() }} 项
            </el-tag>
          </div>
          <el-icon class="collapse-icon" :class="{ 'collapsed': isBusinessCollapsed }">
            <ArrowDown />
          </el-icon>
        </div>
        <div v-show="!isBusinessCollapsed" class="business-content">
          <el-descriptions :column="1" border style="margin-bottom:16px;">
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
        </div>
      </div>

      <!-- 发行上市（关键字段） -->
      <div class="ipo-wrap">
        <div class="ipo-header" @click="toggleIpoCollapse">
          <div class="header-left">
            <el-icon class="header-icon"><TrendCharts /></el-icon>
            <span class="header-text">发行上市</span>
            <el-tag v-if="hasIpoData" class="header-tag" type="warning" size="small">
              {{ getIpoDataCount() }} 项
            </el-tag>
          </div>
          <el-icon class="collapse-icon" :class="{ 'collapsed': isIpoCollapsed }">
            <ArrowDown />
          </el-icon>
        </div>
        <div v-show="!isIpoCollapsed" class="ipo-content">
          <el-descriptions :column="2" border style="margin-bottom:16px;">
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
        </div>
      </div>

      <!-- 关联企业 -->
      <div class="related-wrap">
        <div class="related-header" @click="toggleRelatedCollapse">
          <div class="header-left">
            <el-icon class="header-icon"><OfficeBuilding /></el-icon>
            <span class="header-text">关联企业</span>
            <el-tag v-if="companies.length > 0" class="header-tag" type="info" size="small">
              {{ companies.length }} 家
            </el-tag>
          </div>
          <el-icon class="collapse-icon" :class="{ 'collapsed': isRelatedCollapsed }">
            <ArrowDown />
          </el-icon>
        </div>
        <div v-show="!isRelatedCollapsed" class="related-content">
          <div v-if="companies.length === 0">
            <el-alert title="未解析到关联企业，显示原始片段用于调试" type="warning" show-icon />
            <pre class="raw">{{ relatedSectionPreview }}</pre>
          </div>
          <div v-else>
            <el-table :data="companies" border>
              <el-table-column prop="date" label="截止日期" width="120" align="center" />
              <el-table-column prop="name" label="关联方名称" min-width="200" />
              <el-table-column prop="relationship" label="关联关系" width="150" align="center">
                <template #default="scope">
                  <el-tag :type="getTagType(scope.row.relationship)" size="small">{{ scope.row.relationship }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="ownership" label="所占比例(%)" width="120" align="center">
                <template #default="scope">
                  {{ scope.row.ownership || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="investBegin" label="投资期初(元)" width="150" align="right" />
              <el-table-column prop="investEnd" label="投资期末(元)" width="150" align="right" />
              <el-table-column prop="business" label="主营业务" min-width="200" />
            </el-table>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { OfficeBuilding, ArrowDown, TrendCharts, Document } from '@element-plus/icons-vue'

// 使用类型导入方式导入Props
import type {Props} from '@/modules/market/CompanyProfile'
// 使用命名导入方式导入defaultProps和useCompanyProfile
import {defaultProps, useCompanyProfile} from '@/modules/market/CompanyProfile'
import '@/assets/styles/components/CompanyProfile.css'

const activeTab = ref('overview')

const props = withDefaults(defineProps<Props>(), defaultProps)

// 折叠状态管理
const isRelatedCollapsed = ref(true)
const isIpoCollapsed = ref(true)
const isBusinessCollapsed = ref(true)
const isBasicCollapsed = ref(true)

// 切换关联企业折叠状态
const toggleRelatedCollapse = () => {
  isRelatedCollapsed.value = !isRelatedCollapsed.value
}

// 切换发行上市折叠状态
const toggleIpoCollapse = () => {
  isIpoCollapsed.value = !isIpoCollapsed.value
}

// 切换经营信息折叠状态
const toggleBusinessCollapse = () => {
  isBusinessCollapsed.value = !isBusinessCollapsed.value
}

// 切换基本资料折叠状态
const toggleBasicCollapse = () => {
  isBasicCollapsed.value = !isBasicCollapsed.value
}

// 使用组合式函数
const {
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
} = useCompanyProfile(props)

// 修复tagType函数返回类型
const getTagType = (relationship: string) => {
  if (relationship.includes('控股') || relationship.includes('母公司') || relationship.includes('子公司')) return 'danger'
  if (relationship.includes('参股')) return 'warning'
  if (relationship.includes('关联')) return 'success'
  return 'info'
}

// 计算发行上市数据
const hasIpoData = computed(() => {
  return ipoInfo.value && (
    ipoInfo.value.listDate || 
    ipoInfo.value.issuePrice || 
    ipoInfo.value.method || 
    ipoInfo.value.underwriter ||
    ipoInfo.value.firstOpen ||
    ipoInfo.value.firstClose ||
    ipoView.value.issueVolume ||
    ipoView.value.totalMv
  )
})

// 计算发行上市数据项数
const getIpoDataCount = () => {
  if (!ipoInfo.value) return 0
  const fields = [
    ipoInfo.value.listDate, ipoInfo.value.firstOpen, ipoInfo.value.firstClose,
    ipoView.value.issueVolume, ipoInfo.value.issuePrice, ipoInfo.value.faceValue,
    ipoInfo.value.method, ipoView.value.totalMv, ipoInfo.value.underwriter
  ]
  return fields.filter(field => field && field !== '-').length
}

// 计算经营信息数据
const hasBusinessData = computed(() => {
  return businessInfo.value && (
    businessInfo.value.scope || 
    businessInfo.value.main || 
    businessInfo.value.intro || 
    businessInfo.value.history
  )
})

// 计算经营信息数据项数
const getBusinessDataCount = () => {
  if (!businessInfo.value) return 0
  const fields = [
    businessInfo.value.scope, businessInfo.value.main, 
    businessInfo.value.intro, businessInfo.value.history
  ]
  return fields.filter(field => field && field !== '-').length
}

// 计算基本资料数据
const hasBasicData = computed(() => {
  return basicInfo.value && (
    basicInfo.value.companyName || 
    basicInfo.value.code || 
    basicInfo.value.industry || 
    basicInfo.value.listDate ||
    basicInfo.value.foundDate ||
    basicInfo.value.legal ||
    basicInfo.value.secretary
  )
})

// 计算基本资料数据项数
const getBasicDataCount = () => {
  if (!basicInfo.value) return 0
  const fields = [
    basicInfo.value.companyName, basicInfo.value.englishName, basicInfo.value.shortName,
    basicInfo.value.code, basicInfo.value.relatedListing, basicInfo.value.industry,
    basicInfo.value.listDate, basicInfo.value.foundDate, basicInfo.value.capital,
    basicInfo.value.legal, basicInfo.value.secretary, basicInfo.value.securitiesRepresentative,
    basicInfo.value.phone, basicInfo.value.fax, basicInfo.value.website,
    basicInfo.value.email, basicInfo.value.regAddress, basicInfo.value.officeAddress,
    basicInfo.value.auditFirm
  ]
  return fields.filter(field => field && field !== '-').length
}

// 监听关联企业数据变化，动态调整折叠状态
watch(companies, (newCompanies) => {
  const hasRelatedCompanies = newCompanies && newCompanies.length > 0
  
  if (hasRelatedCompanies) {
    // 有关联企业数据时，展开组件
    isRelatedCollapsed.value = false
  } else {
    // 无关联企业数据时，折叠组件
    isRelatedCollapsed.value = true
  }
}, { immediate: true })

// 监听发行上市数据变化，动态调整折叠状态
watch([ipoInfo, ipoView], ([newIpoInfo, newIpoView]) => {
  const hasIpoData = newIpoInfo && (
    newIpoInfo.listDate || 
    newIpoInfo.issuePrice || 
    newIpoInfo.method || 
    newIpoInfo.underwriter ||
    newIpoInfo.firstOpen ||
    newIpoInfo.firstClose ||
    newIpoView?.issueVolume ||
    newIpoView?.totalMv
  )
  
  if (hasIpoData) {
    // 有发行上市数据时，展开组件
    isIpoCollapsed.value = false
  } else {
    // 无发行上市数据时，折叠组件
    isIpoCollapsed.value = true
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
    // 有经营信息数据时，展开组件
    isBusinessCollapsed.value = false
  } else {
    // 无经营信息数据时，折叠组件
    isBusinessCollapsed.value = true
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
    // 有基本资料数据时，展开组件
    isBasicCollapsed.value = false
  } else {
    // 无基本资料数据时，折叠组件
    isBasicCollapsed.value = true
  }
}, { immediate: true })

</script>

<style scoped>
.related-wrap {
  margin-top: 20px;
}

.related-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.related-header:hover {
  background: #e9ecef;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 16px;
  color: #409eff;
}

.header-text {
  font-weight: 500;
  color: #303133;
}

.header-tag {
  margin-left: 8px;
}

.collapse-icon {
  font-size: 14px;
  color: #666;
  transition: transform 0.3s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.related-content {
  margin-top: 12px;
}

.ipo-wrap {
  margin-top: 20px;
}

.ipo-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.ipo-header:hover {
  background: #e9ecef;
}

.ipo-content {
  margin-top: 12px;
}

.business-wrap {
  margin-top: 20px;
}

.business-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.business-header:hover {
  background: #e9ecef;
}

.business-content {
  margin-top: 12px;
}

.basic-wrap {
  margin-top: 20px;
}

.basic-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.basic-header:hover {
  background: #e9ecef;
}

.basic-content {
  margin-top: 12px;
}
</style>
