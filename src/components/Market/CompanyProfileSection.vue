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
        :tag-type="tagType"
      />
    </div>
  </el-card>
</template>

<script setup lang="ts">
// 使用命名导入方式导入defaultProps和useCompanyProfile
import { defaultProps, useCompanyProfile } from '../CompanyProfile'
// 使用类型导入方式导入Props
import type { Props } from '../CompanyProfile'
import '@/assets/styles/market/CompanyProfileSection.css'
import BasicInfo from './CompanyProfileSection/BasicInfo.vue'
import BusinessInfo from './CompanyProfileSection/BusinessInfo.vue'
import IpoInfo from './CompanyProfileSection/IpoInfo.vue'
import RelatedCompanies from './CompanyProfileSection/RelatedCompanies.vue'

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
</script>

<style scoped>
.company-profile-card {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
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
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8);
}

.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.block-pre {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.5;
}
</style>