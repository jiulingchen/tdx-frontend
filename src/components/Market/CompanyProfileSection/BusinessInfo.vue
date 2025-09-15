<template>
  <el-card class="business-info-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><OfficeBuilding /></el-icon>
          <div class="header-content">
            <h3 class="header-title">经营与简介</h3>
            <span class="header-subtitle">企业运营信息</span>
          </div>
        </div>
      </div>
    </template>
    
    <div class="card-content">
      <div class="business-sections">
        <!-- 经营范围 -->
        <div class="business-section" v-if="businessInfo.scope">
          <div class="section-header">
            <el-icon class="section-icon"><Briefcase /></el-icon>
            <h4 class="section-title">经营范围</h4>
          </div>
          <div class="section-content">
            <BusinessScope :business-info="businessInfo" />
          </div>
        </div>

        <!-- 主营业务 -->
        <div class="business-section" v-if="businessInfo.main">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">主营业务</h4>
          </div>
          <div class="section-content">
            <MainBusiness :business-info="businessInfo" />
          </div>
        </div>

        <!-- 公司简介 -->
        <div class="business-section" v-if="businessInfo.intro">
          <div class="section-header">
            <el-icon class="section-icon"><Document /></el-icon>
            <h4 class="section-title">公司简介</h4>
          </div>
          <div class="section-content">
            <CompanyIntro :business-info="businessInfo" />
          </div>
        </div>

        <!-- 历史介绍 -->
        <div class="business-section" v-if="businessInfo.history">
          <div class="section-header">
            <el-icon class="section-icon"><Clock /></el-icon>
            <h4 class="section-title">历史介绍</h4>
          </div>
          <div class="section-content">
            <HistoryIntro :business-info="businessInfo" />
          </div>
        </div>

        <!-- 无数据状态 -->
        <div v-if="!hasAnyData" class="empty-state">
          <div class="empty-content">
            <el-icon class="empty-icon"><OfficeBuilding /></el-icon>
            <h4 class="empty-title">暂无经营信息</h4>
            <p class="empty-description">当前公司还没有经营与简介信息</p>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { 
  OfficeBuilding, 
  Briefcase, 
  TrendCharts, 
  Document, 
  Clock 
} from '@element-plus/icons-vue'
import BusinessScope from './BusinessScope.vue'
import MainBusiness from './MainBusiness.vue'
import CompanyIntro from './CompanyIntro.vue'
import HistoryIntro from './HistoryIntro.vue'

const props = defineProps<{
  businessInfo: {
    scope: string
    main: string
    intro: string
    history: string
  }
}>()

const hasAnyData = computed(() => {
  return props.businessInfo.scope || 
         props.businessInfo.main || 
         props.businessInfo.intro || 
         props.businessInfo.history
})
</script>

<style scoped>
.business-info-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.business-info-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f2f5;
  background: #fafbfc;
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

.card-content {
  padding: 20px;
}

.business-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.business-section {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.business-section:hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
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

/* 子组件样式优化 */
:deep(.business-scope),
:deep(.main-business),
:deep(.company-intro),
:deep(.history-intro) {
  margin: 0;
  padding: 0;
}

:deep(.business-scope .content),
:deep(.main-business .content),
:deep(.company-intro .content),
:deep(.history-intro .content) {
  background: transparent;
  border: none;
  padding: 0;
  margin: 0;
}

:deep(.business-scope .content p),
:deep(.main-business .content p),
:deep(.company-intro .content p),
:deep(.history-intro .content p) {
  margin: 0 0 8px 0;
  color: #606266;
  line-height: 1.6;
  font-size: 14px;
}

:deep(.business-scope .content p:last-child),
:deep(.main-business .content p:last-child),
:deep(.company-intro .content p:last-child),
:deep(.history-intro .content p:last-child) {
  margin-bottom: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .business-sections {
    gap: 16px;
  }
  
  .business-section {
    padding: 12px;
  }
  
  .section-title {
    font-size: 13px;
  }
  
  .section-content {
    font-size: 13px;
  }
  
  :deep(.business-scope .content p),
  :deep(.main-business .content p),
  :deep(.company-intro .content p),
  :deep(.history-intro .content p) {
    font-size: 13px;
  }
}
</style>
