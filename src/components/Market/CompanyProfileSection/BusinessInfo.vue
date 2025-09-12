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
            <div class="block-pre scope-content" id="business-scope">
              <div class="content-text">{{ displayScope }}</div>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="主营业务">
            <div class="block-pre main-content" id="business-main">
              <div class="content-text main-business-text">{{ displayMain }}</div>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="公司简介">
            <div class="block-pre intro-content" id="business-intro">
              <div class="content-text">{{ displayIntro }}</div>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="历史介绍">
            <div class="block-pre history-content" id="business-history">
              <div class="content-text">{{ displayHistory }}</div>
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { OfficeBuilding } from '@element-plus/icons-vue'

const props = defineProps<{
  businessInfo: {
    scope: string
    main: string
    intro: string
    history: string
  }
}>()

const displayScope = computed(() => {
  const scopeValue = props.businessInfo.scope || '-'
  if (scopeValue === '-') return scopeValue
  return scopeValue
})

const displayMain = computed(() => {
  const mainValue = props.businessInfo.main || '-'
  if (mainValue === '-') return mainValue
  return mainValue
})

const displayIntro = computed(() => {
  const introValue = props.businessInfo.intro || '-'
  if (introValue === '-') return introValue
  return introValue
})

const displayHistory = computed(() => {
  const historyValue = props.businessInfo.history || '-'
  if (historyValue === '-') return historyValue
  return historyValue
})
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

.block-pre {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.7;
  color: #606266;
  font-size: 14px;
  padding: 16px;
  border-radius: 8px;
  background-color: #fafafa;
  border: 1px solid #ebeef5;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.block-pre::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(to bottom, #409eff, #67c23a, #e6a23c, #f56c6c);
}

.block-pre:hover {
  background-color: #f5f7fa;
  border-color: #dcdfe6;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.content-text {
  padding-left: 12px;
}

.main-business-text {
  font-weight: 500;
  color: #409eff;
}

.main-content {
  color: #409eff;
  font-weight: 500;
  background-color: #ecf5ff;
  border-color: #b3d8ff;
}

.main-content:hover {
  background-color: #d9ecff;
  border-color: #409eff;
}

.intro-content, .history-content {
  background-color: #f0f9eb;
  border-color: #c2e7b0;
}

.intro-content:hover, .history-content:hover {
  background-color: #e1f3d8;
  border-color: #67c23a;
}

.scope-content {
  background-color: #fdf6ec;
  border-color: #f5dab1;
}

.scope-content:hover {
  background-color: #faecd8;
  border-color: #e6a23c;
}

/* Webkit浏览器滚动条样式 */
.block-pre::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.block-pre::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 3px;
}

.block-pre::-webkit-scrollbar-thumb {
  background-color: #c0c4cc;
  border-radius: 3px;
  transition: background-color 0.3s ease;
}

.block-pre::-webkit-scrollbar-thumb:hover {
  background-color: #a0a4aa;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-title {
    font-size: 18px;
  }
  
  .block-pre {
    padding: 12px;
    font-size: 13px;
  }
  
  .content-text {
    padding-left: 8px;
  }
  
  :deep(.el-descriptions__label) {
    width: 100px;
    font-size: 13px;
  }
}
</style>