<template>
  <div class="investor-interactions">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><ChatDotRound /></el-icon>
        <div class="header-content">
          <h3 class="header-title">投资者互动</h3>
          <span class="header-subtitle">Investor Interactions</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <!-- 内容区域 -->
    <div v-show="!isCollapsed">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="3" animated />
      </div>

      <!-- 空数据状态 -->
      <div v-else-if="!data || data.length === 0" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无投资者互动数据"
        />
      </div>

      <!-- 数据展示 -->
      <div v-else class="data-container">
        <div class="interactions-list">
          <div 
            v-for="(interaction, index) in paginatedData" 
            :key="index"
            class="interaction-item"
          >
            <div class="interaction-header">
              <div class="interaction-date">
                <el-icon><Calendar /></el-icon>
                <span>{{ interaction.date }}</span>
              </div>
              <el-tag type="info" size="small">投资者问</el-tag>
            </div>
            
            <div class="interaction-question">
              <div class="question-label">投资者问题：</div>
              <div class="question-content">{{ interaction.question }}</div>
            </div>
            
            <div class="interaction-answer">
              <div class="answer-label">公司答复：</div>
              <div class="answer-content">{{ interaction.answer }}</div>
            </div>
          </div>
        </div>

        <!-- 分页组件 -->
        <div v-if="data.length > 0" class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[5, 10, 20, 50]"
            :total="data.length"
            layout="total, sizes, prev, pager, next, jumper"
            background
            class="pagination"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTag, ElPagination } from 'element-plus'
import { ChatDotRound, ArrowDown, Calendar } from '@element-plus/icons-vue'
import type { InvestorInteractionsProps } from '../../../modules/market/types/industryCommentsTypes'

// Props
const props = defineProps<InvestorInteractionsProps>()

// 分页状态
const currentPage = ref(1)
const pageSize = ref(10)

// 折叠状态管理
const isCollapsed = ref(!props.data || props.data.length === 0)

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化，当没有数据时自动折叠
watch(() => props.data, (newData) => {
  if (!newData || newData.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { immediate: true })

// 分页数据
const paginatedData = computed(() => {
  if (!props.data) return []
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.data.slice(start, end)
})

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}
</script>

<style scoped>
.investor-interactions {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #f0f9ff;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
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

.loading-container,
.empty-container {
  padding: 20px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.data-container {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.interactions-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.interaction-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  background: #fafafa;
  transition: box-shadow 0.2s ease;
}

.interaction-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.interaction-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e0e0e0;
}

.interaction-date {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #666;
  font-size: 14px;
}

.interaction-question {
  margin-bottom: 16px;
}

.question-label {
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  font-size: 14px;
}

.question-content {
  color: #666;
  line-height: 1.6;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.interaction-answer {
  margin-bottom: 0;
}

.answer-label {
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  font-size: 14px;
}

.answer-content {
  color: #666;
  line-height: 1.6;
  padding: 12px;
  background: #f0f9ff;
  border-radius: 6px;
  border-left: 4px solid #67c23a;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.pagination {
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .data-container {
    padding: 16px;
  }
  
  .interaction-item {
    padding: 16px;
  }
  
  .interaction-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
