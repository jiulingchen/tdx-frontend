<template>
  <el-card class="fund-manager-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><User /></el-icon>
          <div class="header-content">
            <h3 class="header-title">基金管理人</h3>
            <span class="header-subtitle">基金管理人相关信息</span>
          </div>
        </div>
      </div>
    </template>
    <div class="card-content">
      <div v-if="!hasData" class="empty-state">
        <div class="empty-content">
          <el-icon class="empty-icon"><User /></el-icon>
          <h4 class="empty-title">暂无基金管理人信息</h4>
          <p class="empty-description">当前ETF还没有基金管理人数据</p>
        </div>
      </div>
      <div v-else class="info-sections">
        <!-- 管理人信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><OfficeBuilding /></el-icon>
            <h4 class="section-title">管理人信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div 
                v-for="(value, key) in filteredManagerInfo" 
                :key="key" 
                class="info-item"
              >
                <div class="info-label">{{ getLabel(key) }}</div>
                <div class="info-value">{{ value }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { User, OfficeBuilding } from '@element-plus/icons-vue'
import type { FundManagerInfo } from '@/modules/etf/etfInfoParser'

const props = defineProps<{
  fundManagerInfo: FundManagerInfo
}>()

// 过滤掉空值的字段，只显示有值的字段
const filteredManagerInfo = computed(() => {
  const filtered: Record<string, string> = {}
  for (const [key, value] of Object.entries(props.fundManagerInfo)) {
    if (value !== undefined && value !== null && value !== '') {
      filtered[key] = value
    }
  }
  return filtered
})

// 计算是否有数据
const hasData = computed(() => Object.keys(filteredManagerInfo.value).length > 0)

// 获取字段的中文标签
const getLabel = (key: string): string => {
  const labelMap: Record<string, string> = {
    managerName: '管理人名称',
    legalRepresentative: '法人代表',
    registeredCapital: '注册资本',
    establishmentDate: '成立日期',
    businessScope: '经营范围',
    registeredAddress: '注册地址',
    officeAddress: '办公地址',
    website: '公司网址',
    contactPhone: '联系电话',
    email: '电子邮箱',
    totalAssets: '管理资产规模',
    fundCount: '管理基金数量'
  }
  
  return labelMap[key] || key
}
</script>

<style scoped>
.fund-manager-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.fund-manager-card:hover {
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
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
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
  color: #e6a23c;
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
}
</style>

