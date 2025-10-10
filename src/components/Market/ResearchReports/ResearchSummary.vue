<template>
  <div class="research-summary-container">
    <div class="section-content">
      <el-skeleton v-if="loading" :rows="5" animated />
      
      <div v-else-if="summaryData && summaryData.summaries.length > 0" class="summary-list">
        <div 
          v-for="(summary, index) in paginatedSummaries" 
          :key="`summary-${index}`"
          class="summary-item"
        >
          <div class="summary-header">
            <div class="summary-meta">
              <el-tag type="info" size="small">{{ summary.date }}</el-tag>
              <el-tag :type="getRatingType(summary.rating)" size="small">{{ summary.rating }}</el-tag>
              <span class="institution">{{ summary.institution }}</span>
            </div>
          </div>
          
          <div class="summary-title">
            <h4>{{ summary.title }}</h4>
          </div>
          
          <div class="summary-content">
            <div class="content-section">
              <div class="section-label">
                <el-icon class="label-icon"><ChatDotRound /></el-icon>
                <span>核心观点</span>
              </div>
              <div class="content-text">
                {{ summary.content }}
              </div>
            </div>
          </div>
        </div>
        
        <!-- 分页组件 -->
        <div v-if="summaryData && summaryData.summaries.length > pageSize" class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="summaryData.summaries.length"
            layout="total, prev, pager, next, sizes"
            :page-sizes="[5, 10, 15, 20]"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            class="custom-pagination"
          />
        </div>
      </div>
      
      <el-empty v-else description="暂无研报摘要数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Document, ChatDotRound } from '@element-plus/icons-vue'
import type { ResearchSummaryData } from '../../../modules/market/researchReportsParser'

interface Props {
  loading?: boolean
  summaryData?: ResearchSummaryData | null
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  summaryData: null
})

// 分页状态
const currentPage = ref(1)
const pageSize = ref(5)

// 分页数据
const paginatedSummaries = computed(() => {
  if (!props.summaryData?.summaries) return []
  
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.summaryData.summaries.slice(start, end)
})

// 分页事件处理
const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  currentPage.value = 1
}

const handleCurrentChange = (newPage: number) => {
  currentPage.value = newPage
}

// 获取评级标签类型
const getRatingType = (rating: string): string => {
  switch (rating) {
    case '买入':
      return 'success'
    case '增持':
      return 'warning'
    case '中性':
      return 'info'
    case '减持':
      return 'warning'
    case '卖出':
      return 'danger'
    default:
      return 'info'
  }
}
</script>

<style scoped>
.research-summary-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.section-header {
  background: #f8f9fa;
  color: #303133;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #ebeef5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 24px;
  color: #409eff;
}

.header-content {
  display: flex;
  flex-direction: column;
}

.header-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.header-subtitle {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 2px;
}

.section-content {
  padding: 24px;
}

.summary-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.summary-item {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.summary-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.summary-header {
  background: #f8f9fa;
  padding: 12px 16px;
  border-bottom: 1px solid #ebeef5;
}

.summary-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.institution {
  font-weight: 600;
  color: #409eff;
  font-size: 14px;
}

.summary-title {
  padding: 16px;
  background: white;
}

.summary-title h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  line-height: 1.5;
}

.summary-content {
  padding: 0 16px 16px;
  background: white;
}

.content-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: #606266;
  font-size: 14px;
}

.label-icon {
  color: #409eff;
  font-size: 16px;
}

.content-text {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.6;
  color: #606266;
  white-space: pre-line; /* 保留换行但合并多余空格 */
  word-break: break-word;
  text-align: justify; /* 两端对齐 */
  text-indent: 2em; /* 首行缩进 */
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.custom-pagination {
  --el-pagination-font-size: 14px;
  --el-pagination-bg-color: #fff;
  --el-pagination-text-color: #606266;
  --el-pagination-border-radius: 4px;
  --el-pagination-button-color: #606266;
  --el-pagination-button-bg-color: #fff;
  --el-pagination-button-disabled-color: #c0c4cc;
  --el-pagination-button-disabled-bg-color: #fff;
  --el-pagination-hover-color: #409eff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .summary-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .section-content {
    padding: 16px;
  }
  
  .summary-title {
    padding: 12px;
  }
  
  .summary-content {
    padding: 0 12px 12px;
  }
}
</style>
