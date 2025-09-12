<template>
  <el-card class="info-card" shadow="never">
    <template #header>
      <div class="card-header">
        <el-icon class="header-icon"><OfficeBuilding /></el-icon>
        <span class="card-title">经营与简介</span>
      </div>
    </template>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="经营范围">
            <BusinessScope :business-info="businessInfo" />
          </el-descriptions-item>
          <el-descriptions-item label="主营业务">
            <MainBusiness :business-info="businessInfo" />
          </el-descriptions-item>
          <el-descriptions-item label="公司简介">
            <CompanyIntro :business-info="businessInfo" />
          </el-descriptions-item>
          <el-descriptions-item label="历史介绍">
            <HistoryIntro :business-info="businessInfo" />
          </el-descriptions-item>
        </el-descriptions>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup lang="ts">
import { OfficeBuilding } from '@element-plus/icons-vue'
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
  padding: 0 !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-title {
    font-size: 18px;
  }
  
  :deep(.el-descriptions__label) {
    width: 100px;
    font-size: 13px;
  }
}
</style>