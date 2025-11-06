<template>
  <el-card class="company-profile-card" shadow="never">
    <div v-if="!symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center"><el-skeleton :rows="6" animated /></div>
      <div v-else-if="error" class="center"><el-alert :title="error" type="error" show-icon /></div>

      <div v-else>
        <!-- 公司名称和代码展示 -->
        <div class="company-header">
          <h2 class="company-name">{{ basicInfo.companyName }}</h2>
          <div class="company-code">{{ basicInfo.code }} | {{ basicInfo.shortName }}</div>
          <el-tag class="industry-tag" :type="tagType">{{ basicInfo.industry }}</el-tag>
        </div>

        <!-- 基本资料 -->
        <BasicInfo
          :basic-info="basicInfo"
          :format-url="formatUrl"
        />

        <!-- 经营范围与简介 -->
        <BusinessInfo
          :business-info="businessInfo"
        />

        <!-- 发行上市（关键字段） -->
        <IpoInfo
          :ipo-info="ipoInfo"
          :ipo-view="ipoView"
        />

        <!-- 关联企业 -->
        <RelatedCompanies
          :companies="companies"
          :related-section-preview="relatedSectionPreview"
          :raw-content="relatedSectionPreview"
        />
        <!-- 原始数据模块已移除 -->
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
// 使用类型导入方式导入Props
import type {Props} from '@/modules/market/companyProfile'
// 使用命名导入方式导入defaultProps和useCompanyProfile
import {defaultProps, useCompanyProfile} from '@/modules/market/companyProfile'
import '@/assets/styles/market/CompanyProfileSection.css'
import { defineAsyncComponent } from 'vue'
import { CompanyProfileSectionComponents } from './CompanyProfileSection/index'

// 使用统一导出入口，避免直接导入，实现解耦
const BasicInfo = defineAsyncComponent(CompanyProfileSectionComponents.BasicInfo)
const BusinessInfo = defineAsyncComponent(CompanyProfileSectionComponents.BusinessInfo)
const IpoInfo = defineAsyncComponent(CompanyProfileSectionComponents.IpoInfo)
const RelatedCompanies = defineAsyncComponent(CompanyProfileSectionComponents.RelatedCompanies)
// 移除了 RawContent 的导入

const props = withDefaults(defineProps<Props>(), defaultProps)

// Using the composable function
const {
  loading,
  error,
  basicInfo,
  businessInfo,
  ipoInfo,
  ipoView,
  companies,
  relatedSectionPreview,
  formatUrl,
  tagType
  // 移除了 rawContent 和 refresh（未使用）
} = useCompanyProfile(props)
</script>

<style scoped>
.company-profile-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
}

.company-profile-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  border-radius: 16px 16px 0 0;
}

.company-header {
  text-align: center;
  padding: 20px 0;
  margin-bottom: 24px;
  border-bottom: 1px solid #ebeef5;
}

.company-name {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.company-code {
  font-size: 16px;
  color: #606266;
  margin-bottom: 12px;
}

.industry-tag {
  font-size: 12px;
}

.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
</style>
