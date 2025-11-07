<template>
  <el-card class="index-info-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          <div class="header-content">
            <h3 class="header-title">跟踪指数</h3>
            <span class="header-subtitle">跟踪指数相关信息</span>
          </div>
        </div>
      </div>
    </template>
    <div class="card-content">
      <div v-if="!hasData" class="empty-state">
        <div class="empty-content">
          <el-icon class="empty-icon"><TrendCharts /></el-icon>
          <h4 class="empty-title">暂无跟踪指数信息</h4>
          <p class="empty-description">当前ETF还没有跟踪指数数据</p>
        </div>
      </div>
      <div v-else class="info-sections">
        <!-- 指数信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">指数信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div 
                v-for="(value, key) in filteredIndexInfo" 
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
import { TrendCharts } from '@element-plus/icons-vue'
import type { IndexInfo } from '@/modules/etf/etfInfoParser'

const props = defineProps<{
  indexInfo: IndexInfo
}>()

// 过滤掉空值的字段，只显示有值的字段
const filteredIndexInfo = computed(() => {
  const filtered: Record<string, string> = {}
  for (const [key, value] of Object.entries(props.indexInfo)) {
    if (value !== undefined && value !== null && value !== '') {
      filtered[key] = value
    }
  }
  return filtered
})

// 计算是否有数据
const hasData = computed(() => Object.keys(filteredIndexInfo.value).length > 0)

// 获取字段的中文标签
const getLabel = (key: string): string => {
  const labelMap: Record<string, string> = {
    indexCode: '指数代码',
    indexName: '指数名称',
    indexFullName: '指数全称',
    baseDate: '基日',
    basePoint: '基点',
    publisher: '发布机构',
    calculationMethod: '计算方法',
    constituentCount: '成分股数量',
    updateFrequency: '更新频率',
    indexDescription: '指数描述'
  }
  
  return labelMap[key] || key
}
</script>

<style scoped>
.index-info-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.index-info-card:hover {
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

