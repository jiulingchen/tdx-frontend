<template>
  <el-card class="basic-info-card" shadow="never">
    <template #header>
      <div class="card-header" @click="toggleCollapse">
        <div class="header-left">
          <el-icon class="header-icon"><Document /></el-icon>
          <div class="header-content">
            <h3 class="header-title">基本资料</h3>
            <span class="header-subtitle">公司基本信息</span>
          </div>
        </div>
        <div class="header-right">
          <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
            <ArrowDown />
          </el-icon>
        </div>
      </div>
    </template>

    <div v-show="!isCollapsed" class="card-content">
      <div class="info-sections">
        <!-- 公司基本信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><OfficeBuilding /></el-icon>
            <h4 class="section-title">公司信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">公司名称</div>
                <div class="info-value company-name">{{ basicInfo.companyName || '-' }}</div>
              </div>
              <div class="info-item" v-if="basicInfo.englishName">
                <div class="info-label">英文名称</div>
                <div class="info-value english-name">{{ basicInfo.englishName }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">证券简称</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="primary">{{ basicInfo.shortName || '-' }}</el-tag>
                </div>
              </div>
              <div class="info-item">
                <div class="info-label">证券代码</div>
                <div class="info-value">
                  <el-tag class="info-tag code-tag" type="primary">{{ basicInfo.code || '-' }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="basicInfo.formerName">
                <div class="info-label">曾用简称</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="info">{{ basicInfo.formerName }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="basicInfo.relatedListing">
                <div class="info-label">关联上市</div>
                <div class="info-value related-listing">{{ basicInfo.relatedListing }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 行业分类信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">行业分类</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">行业类别</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="success">{{ basicInfo.industry || '-' }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="basicInfo.securityCategory">
                <div class="info-label">证券类别</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="primary">{{ basicInfo.securityCategory }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="basicInfo.relatedIndices">
                <div class="info-label">相关指数</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="warning">{{ basicInfo.relatedIndices }}</el-tag>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 时间信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><Clock /></el-icon>
            <h4 class="section-title">时间信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">上市日期</div>
                <div class="info-value date-text">{{ basicInfo.listDate || '-' }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">成立日期</div>
                <div class="info-value date-text">{{ basicInfo.foundDate || '-' }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">注册资本</div>
                <div class="info-value capital-text">{{ basicInfo.capital || '-' }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 管理层信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><User /></el-icon>
            <h4 class="section-title">管理层</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">法人代表</div>
                <div class="info-value person-text">{{ basicInfo.legal || '-' }}</div>
              </div>
              <div class="info-item" v-if="basicInfo.generalManager">
                <div class="info-label">总经理</div>
                <div class="info-value person-text">{{ basicInfo.generalManager }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">公司董秘</div>
                <div class="info-value person-text">{{ basicInfo.secretary || '-' }}</div>
              </div>
              <div class="info-item" v-if="basicInfo.securitiesRepresentative">
                <div class="info-label">证券事务代表</div>
                <div class="info-value person-text">{{ basicInfo.securitiesRepresentative }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 联系信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><Phone /></el-icon>
            <h4 class="section-title">联系信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="basicInfo.phone">
                <div class="info-label">联系电话</div>
                <div class="info-value contact-text">{{ basicInfo.phone }}</div>
              </div>
              <div class="info-item" v-if="basicInfo.fax">
                <div class="info-label">传真</div>
                <div class="info-value contact-text">{{ basicInfo.fax }}</div>
              </div>
              <div class="info-item" v-if="basicInfo.website">
                <div class="info-label">公司网址</div>
                <div class="info-value">
                  <el-link
                    :href="formatUrl(basicInfo.website)"
                    target="_blank"
                    type="primary"
                    class="website-link"
                  >
                    {{ basicInfo.website }}
                  </el-link>
                </div>
              </div>
              <div class="info-item" v-if="basicInfo.email">
                <div class="info-label">电子信箱</div>
                <div class="info-value email-text">{{ basicInfo.email }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 地址信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><Location /></el-icon>
            <h4 class="section-title">地址信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="basicInfo.regAddress">
                <div class="info-label">注册地址</div>
                <div class="info-value address-text">{{ basicInfo.regAddress }}</div>
              </div>
              <div class="info-item" v-if="basicInfo.officeAddress">
                <div class="info-label">办公地址</div>
                <div class="info-value address-text">{{ basicInfo.officeAddress }}</div>
              </div>
              <div class="info-item" v-if="basicInfo.auditFirm">
                <div class="info-label">会计事务所</div>
                <div class="info-value audit-text">{{ basicInfo.auditFirm }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 无数据状态 -->
        <div v-if="!hasAnyData" class="empty-state">
          <div class="empty-content">
            <el-icon class="empty-icon"><Document /></el-icon>
            <h4 class="empty-title">暂无基本信息</h4>
            <p class="empty-description">当前公司还没有基本信息数据</p>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Clock, Document, Location, OfficeBuilding, Phone, TrendCharts, User, ArrowDown } from '@element-plus/icons-vue'
import { useBasicInfo } from '@/modules/market/companyProfileSection/basicInfo'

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

const { hasAnyData } = useBasicInfo(props)

// 折叠状态管理
const isCollapsed = ref(true)

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听基本资料数据变化，动态调整折叠状态
watch(() => props.basicInfo, (newBasicInfo) => {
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
    isCollapsed.value = false
  } else {
    // 无基本资料数据时，折叠组件
    isCollapsed.value = true
  }
}, { immediate: true })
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

.basic-info-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f2f5;
  background: #fafbfc;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.card-header:hover {
  background: #f0f2f5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #f0f9ff;
  padding: 8px;
  border-radius: 6px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.3s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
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
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.info-section:hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.section-icon {
  font-size: 16px;
  color: #409eff;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.section-content {
  color: #606266;
  line-height: 1.6;
  font-size: 14px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: #ffffff;
  border-radius: 6px;
  border: 1px solid #f0f2f5;
  transition: all 0.2s ease;
}

.info-item:hover {
  background: #f8f9fa;
  border-color: #e4e7ed;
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
  font-weight: 500;
}

.date-text {
  color: #67c23a;
  font-weight: 500;
}

.contact-text {
  color: #909399;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.address-text {
  color: #606266;
  line-height: 1.5;
}

.audit-text {
  color: #909399;
}

.email-text {
  color: #409eff;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.website-link {
  font-weight: 500;
  text-decoration: none;
}

.website-link:hover {
  text-decoration: underline;
}

.related-listing {
  color: #e6a23c;
  font-weight: 500;
}

.info-tag {
  margin-right: 6px;
  margin-bottom: 4px;
  font-weight: 500;
}

.code-tag {
  font-weight: 600;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
}

.empty-title {
  font-size: 16px;
  color: #909399;
  margin: 0;
  font-weight: 500;
}

.empty-description {
  color: #c0c4cc;
  margin: 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }

  .info-sections {
    gap: 16px;
  }

  .info-section {
    padding: 12px;
  }

  .info-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .info-item {
    padding: 10px;
  }

  .section-title {
    font-size: 13px;
  }

  .info-value {
    font-size: 13px;
  }

  .company-name {
    font-size: 15px;
  }
}
</style>