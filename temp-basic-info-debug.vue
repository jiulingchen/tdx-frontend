<template>
  <el-card class="basic-info-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Document /></el-icon>
          <div class="header-content">
            <h3 class="header-title">基本资料</h3>
            <span class="header-subtitle" v-if="basicInfo.companyName">
              {{ basicInfo.companyName }}
            </span>
          </div>
        </div>
      </div>
    </template>
    
    <div class="card-content">
      <!-- 调试信息 -->
      <div style="background: #f5f5f5; padding: 10px; margin: 10px 0; border-radius: 4px; font-family: monospace; font-size: 12px;">
        <h4>调试信息:</h4>
        <p>basicInfo.companyName: {{ basicInfo.companyName }}</p>
        <p>basicInfo.englishName: {{ basicInfo.englishName }}</p>
        <p>basicInfo.shortName: {{ basicInfo.shortName }}</p>
        <p>basicInfo.code: {{ basicInfo.code }}</p>
        <p>basicInfo.industry: {{ basicInfo.industry }}</p>
        <p>basicInfo.listDate: {{ basicInfo.listDate }}</p>
        <p>完整basicInfo对象: {{ JSON.stringify(basicInfo, null, 2) }}</p>
      </div>
      
      <div class="info-sections">
        <!-- 公司基本信息 -->
        <div class="info-section">
          <h4 class="section-title">
            <el-icon class="section-icon"><OfficeBuilding /></el-icon>
            公司信息
          </h4>
          <div class="info-grid">
            <div class="info-item">
              <label class="info-label">公司名称</label>
              <div class="info-value company-name">{{ basicInfo.companyName || '-' }}</div>
            </div>
            <div class="info-item">
              <label class="info-label">英文名称</label>
              <div class="info-value english-name">{{ basicInfo.englishName || '-' }}</div>
            </div>
            <div class="info-item">
              <label class="info-label">证券简称</label>
              <el-tag class="info-tag" type="primary">{{ basicInfo.shortName || '-' }}</el-tag>
            </div>
            <div class="info-item">
              <label class="info-label">证券代码</label>
              <el-tag class="info-tag code-tag" type="primary">{{ basicInfo.code || '-' }}</el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { 
  Document, 
  OfficeBuilding
} from '@element-plus/icons-vue'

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
.basic-info-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  color: #409eff;
  font-size: 20px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-subtitle {
  font-size: 13px;
  color: #909399;
  font-weight: 400;
}

.card-content {
  padding: 20px;
}

.info-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-section {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e4e7ed;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.section-icon {
  color: #409eff;
  font-size: 16px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-label {
  font-size: 12px;
  color: #909399;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  word-break: break-word;
}

.company-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.english-name {
  color: #606266;
  font-style: italic;
}

.info-tag {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 500;
  width: fit-content;
}

.code-tag {
  font-weight: 600;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
}
</style>
