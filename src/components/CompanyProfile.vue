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
      <el-descriptions title="基本资料" :column="2" border style="margin-bottom:16px;">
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

      <!-- 经营范围与简介 -->
      <el-descriptions title="经营与简介" :column="1" border style="margin-bottom:16px;">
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
      <el-descriptions title="发行上市" :column="2" border style="margin-bottom:16px;">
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
  </el-card>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
const activeTab = ref('overview')
import { useCompanyProfileStore } from '../modules/market/companyProfileStore'
import { parseCompanyProfileContent, type ParsedProfile } from '../modules/market'

// 使用命名导入方式导入defaultProps和useCompanyProfile
import { defaultProps, useCompanyProfile } from './CompanyProfile.ts'
// 使用类型导入方式导入Props
import type { Props } from './CompanyProfile.ts'
import '@/assets/styles/components/CompanyProfile.css'

const props = withDefaults(defineProps<Props>(), defaultProps)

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

</script>