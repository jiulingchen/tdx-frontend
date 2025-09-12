<template>
  <el-card class="info-card" shadow="never">
    <template #header>
      <div class="card-header">
        <el-icon class="header-icon"><Document /></el-icon>
        <span class="card-title">基本资料</span>
      </div>
    </template>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="公司名称" :span="2">
            <span class="highlight-text company-name">{{ basicInfo.companyName || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="英文名称" :span="2">
            <span class="english-name">{{ basicInfo.englishName || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="证券简称">
            <el-tag class="info-tag" type="primary">{{ basicInfo.shortName || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="证券代码">
            <el-tag class="info-tag code-tag" type="primary">{{ basicInfo.code || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="曾用简称" :span="2" v-if="basicInfo.formerName">
            <el-tag class="info-tag" type="info">{{ basicInfo.formerName || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="关联上市" :span="2" v-if="basicInfo.relatedListing">
            <span class="related-listing">{{ basicInfo.relatedListing || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="相关指数" :span="2" v-if="basicInfo.relatedIndices">
            <el-tag class="info-tag" type="warning">{{ basicInfo.relatedIndices || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="行业类别" :span="2">
            <el-tag class="info-tag" type="success">{{ basicInfo.industry || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="证券类别" :span="2" v-if="basicInfo.securityCategory">
            <el-tag class="info-tag" type="primary">{{ basicInfo.securityCategory || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="上市日期">
            <span class="date-text">{{ basicInfo.listDate || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="成立日期">
            <span class="date-text">{{ basicInfo.foundDate || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="注册资本" :span="2">
            <span class="highlight-text capital-text">{{ basicInfo.capital || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="法人代表">
            <span class="person-text">{{ basicInfo.legal || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="总 经 理">
            <span class="person-text">{{ basicInfo.generalManager || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="公司董秘">
            <span class="person-text">{{ basicInfo.secretary || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="证券事务代表">
            <span class="person-text">{{ basicInfo.securitiesRepresentative || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="联系电话">
            <span class="contact-text">{{ basicInfo.phone || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="传真">
            <span class="contact-text">{{ basicInfo.fax || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="公司网址" :span="2">
            <el-link 
              v-if="basicInfo.website" 
              :href="formatUrl(basicInfo.website)" 
              target="_blank" 
              type="primary"
              class="website-link"
            >
              {{ basicInfo.website }}
            </el-link>
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="电子信箱" :span="2">
            <span class="email-text">{{ basicInfo.email || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="注册地址" :span="2">
            <span class="address-text">{{ basicInfo.regAddress || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="办公地址" :span="2">
            <span class="address-text">{{ basicInfo.officeAddress || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="会计事务所" :span="2">
            <span class="audit-text">{{ basicInfo.auditFirm || '-' }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup lang="ts">
import { Document } from '@element-plus/icons-vue'

const props = defineProps<{
  basicInfo: {
    companyName: string
    englishName: string
    shortName: string
    formerName?: string
    relatedListing?: string
    code: string
    industry: string
    securityCategory?: string
    relatedIndices?: string
    listDate: string
    foundDate: string
    capital: string
    legal: string
    generalManager?: string
    secretary: string
    securitiesRepresentative?: string
    phone: string
    fax: string
    website: string
    email: string
    regAddress: string
    officeAddress: string
    auditFirm: string
  }
  formatUrl: (url: string) => string
}>()
</script>

<style scoped>
.info-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
}

.info-card:hover {
  box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  align-items: center;
  padding: 12px 0;
}

.header-icon {
  margin-right: 10px;
  font-size: 20px;
  color: #409eff;
  background: linear-gradient(135deg, #409eff 0%, #337ecc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.card-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  background: linear-gradient(135deg, #303133 0%, #606266 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

:deep(.el-descriptions__label) {
  font-weight: 500;
  color: #606266;
  background-color: #f5f7fa;
  width: 120px;
}

:deep(.el-descriptions__content) {
  color: #303133;
}

.highlight-text {
  font-weight: 500;
  color: #303133;
}

.company-name {
  font-size: 18px;
  font-weight: 600;
  color: #409eff;
}

.english-name {
  font-style: italic;
  color: #606266;
}

.capital-text {
  font-weight: 600;
  color: #e6a23c;
}

.person-text {
  color: #409eff;
}

.date-text {
  color: #67c23a;
}

.contact-text {
  color: #909399;
}

.address-text {
  color: #606266;
}

.audit-text {
  color: #909399;
}

.email-text {
  color: #409eff;
}

.website-link {
  font-weight: 500;
}

.info-tag {
  margin-right: 6px;
  margin-bottom: 4px;
}

.code-tag {
  font-weight: 600;
}

.related-listing {
  color: #e6a23c;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  :deep(.el-descriptions__label) {
    width: 100px;
    font-size: 13px;
  }
  
  .card-title {
    font-size: 18px;
  }
  
  .company-name {
    font-size: 16px;
  }
}
</style>