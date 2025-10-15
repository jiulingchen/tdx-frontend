<template>
  <div class="executive-governance">
    <div v-if="!symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center">
        <div class="loading-content">
          <el-icon class="loading-icon"><Loading /></el-icon>
          <p class="loading-text">正在加载高层治理数据...</p>
          <el-skeleton :rows="5" animated class="skeleton-loader" />
          <div class="loading-progress">
            <el-progress 
              :percentage="loadingProgress" 
              :show-text="false"
              status="success"
              :stroke-width="3"
            />
            <span class="progress-text">{{ loadingProgress }}%</span>
          </div>
        </div>
      </div>
      
      <div v-else-if="error" class="center">
        <el-alert :title="error" type="error" show-icon>
          <template #default>
            <div class="error-content">
              <p>{{ error }}</p>
              <el-button type="primary" size="small" @click="refreshData">
                重新加载
              </el-button>
            </div>
          </template>
        </el-alert>
      </div>

      <div v-else-if="!hasData && !loading" class="center">
        <el-empty description="暂无高层治理数据">
          <template #image>
            <el-icon class="empty-state-icon"><Document /></el-icon>
          </template>
          <template #description>
            <div class="empty-state-text">
              <p>该股票暂无高层治理相关信息</p>
              <p class="empty-subtitle">包括高管变动、高管列表、高管兼职等信息</p>
            </div>
          </template>
        </el-empty>
      </div>

      <div v-else class="governance-modules">
        <!-- 高管及相关持股变动 -->
        <div class="business-section">
          <div class="section-header" @click="toggleCollapse('changes')">
            <div class="header-left">
              <el-icon class="header-icon"><TrendCharts /></el-icon>
              <div class="header-content">
                <h3 class="header-title">高管及相关持股变动</h3>
                <span class="header-subtitle">Executive & Shareholding Changes</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isChangesCollapsed }"><ArrowDown /></el-icon>
            </div>
          </div>
          <div v-show="!isChangesCollapsed" class="section-content">
            <ExecutiveChanges :data="data" :raw-content="rawContent" />
          </div>
        </div>

        <!-- 高管列表 -->
        <div class="business-section">
          <div class="section-header" @click="toggleCollapse('list')">
            <div class="header-left">
              <el-icon class="header-icon"><User /></el-icon>
              <div class="header-content">
                <h3 class="header-title">高管列表</h3>
                <span class="header-subtitle">Executive List</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isListCollapsed }"><ArrowDown /></el-icon>
            </div>
          </div>
          <div v-show="!isListCollapsed" class="section-content">
            <ExecutiveList 
              :executives="data?.executives || []"
              :board-members="data?.boardMembers || []"
              :supervisory-members="data?.supervisoryMembers || []"
              :raw-content="rawContent"
            />
          </div>
        </div>

        <!-- 高管兼职 -->
        <div class="business-section">
          <div class="section-header" @click="toggleCollapse('partTime')">
            <div class="header-left">
              <el-icon class="header-icon"><OfficeBuilding /></el-icon>
              <div class="header-content">
                <h3 class="header-title">高管兼职</h3>
                <span class="header-subtitle">Executive Part-time Positions</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isPartTimeCollapsed }"><ArrowDown /></el-icon>
            </div>
          </div>
          <div v-show="!isPartTimeCollapsed" class="section-content">
            <ExecutivePartTime :data="data" :raw-content="rawContent" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, defineAsyncComponent } from 'vue'
import { Loading, TrendCharts, User, OfficeBuilding, ArrowDown, Document } from '@element-plus/icons-vue'
import { useExecutiveGovernanceOptimized } from '@/modules/market/composables/useExecutiveGovernanceOptimized'

// 异步加载子组件以提升初始加载性能
const ExecutiveChanges = defineAsyncComponent(() => import('./ExecutiveChangesOptimized.vue'))
const ExecutiveList = defineAsyncComponent(() => import('./ExecutiveList.vue'))
const ExecutivePartTime = defineAsyncComponent(() => import('./ExecutivePartTime.vue'))

// Props
interface Props {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

const props = withDefaults(defineProps<Props>(), {
  symbol: '',
  market: 'SZ',
  limit: 1
})

// 使用优化的composable
const {
  loading,
  error,
  data,
  rawContent,
  loadingProgress,
  refresh,
  hasData
} = useExecutiveGovernanceOptimized(props)

// 折叠状态 - 默认折叠，有数据时再展开
const isChangesCollapsed = ref(true)
const isListCollapsed = ref(true)
const isPartTimeCollapsed = ref(true)

const toggleCollapse = (key: 'changes' | 'list' | 'partTime') => {
  if (key === 'changes') isChangesCollapsed.value = !isChangesCollapsed.value
  if (key === 'list') isListCollapsed.value = !isListCollapsed.value
  if (key === 'partTime') isPartTimeCollapsed.value = !isPartTimeCollapsed.value
}

// 优化的数据检查计算属性 - 使用缓存和更高效的检查
const hasExecutiveChangesData = computed(() => {
  if (!data.value && !rawContent.value) return false
  
  // 优先检查结构化数据
  if (data.value) {
    const currentData = data.value
    const hasShareChanges = currentData.executives.some(exec => 
      exec.shares && exec.shares.trim() !== '' && exec.shares !== '0'
    )
    return hasShareChanges || currentData.executives.length > 0
  }
  
  // 回退到原始内容检查
  if (rawContent.value) {
    const noDataKeywords = ['无数据', '暂无数据', '无变动', '暂无变动', '无记录', '暂无记录']
    if (noDataKeywords.some(keyword => rawContent.value.includes(keyword))) {
      return false
    }
    
    return rawContent.value.includes('【1.高管及相关持股变动】') && 
           rawContent.value.includes('┌') && 
           rawContent.value.includes('└')
  }
  
  return false
})

const hasExecutiveListData = computed(() => {
  if (!data.value && !rawContent.value) return false
  
  // 优先检查结构化数据
  if (data.value) {
    const currentData = data.value
    return currentData.executives.length > 0 || 
           currentData.boardMembers.length > 0 || 
           currentData.supervisoryMembers.length > 0
  }
  
  // 回退到原始内容检查
  if (rawContent.value) {
    const noDataKeywords = ['无数据', '暂无数据', '无高管', '暂无高管', '无董事', '暂无董事']
    if (noDataKeywords.some(keyword => rawContent.value.includes(keyword))) {
      return false
    }
    
    return rawContent.value.includes('【2.高管列表】') && 
           rawContent.value.includes('┌') && 
           rawContent.value.includes('└')
  }
  
  return false
})

const hasExecutivePartTimeData = computed(() => {
  if (!rawContent.value) return false
  
  const noDataKeywords = ['无数据', '暂无数据', '无兼职', '暂无兼职', '无高管兼职', '暂无高管兼职']
  if (noDataKeywords.some(keyword => rawContent.value.includes(keyword))) {
    return false
  }
  
  return rawContent.value.includes('【3.高管兼职】') && 
         rawContent.value.includes('┌') && 
         rawContent.value.includes('└')
})

// 监听数据变化，自动展开有数据的模块
watch(hasExecutiveChangesData, (hasData) => {
  if (hasData) {
    isChangesCollapsed.value = false
  }
})

watch(hasExecutiveListData, (hasData) => {
  if (hasData) {
    isListCollapsed.value = false
  }
})

watch(hasExecutivePartTimeData, (hasData) => {
  if (hasData) {
    isPartTimeCollapsed.value = false
  }
})

// 刷新数据方法
const refreshData = () => {
  refresh()
}
</script>

<style scoped>
.executive-governance {
  padding: 0;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  padding: 40px 20px;
}

.loading-content {
  text-align: center;
  max-width: 400px;
}

.loading-icon {
  font-size: 32px;
  color: #409eff;
  margin-bottom: 16px;
}

.loading-text {
  font-size: 16px;
  color: #606266;
  margin-bottom: 20px;
}

.skeleton-loader {
  margin-bottom: 20px;
}

.loading-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-text {
  font-size: 14px;
  color: #606266;
  min-width: 40px;
}

.error-content {
  text-align: center;
}

.governance-modules {
  padding: 20px;
}

/* 对齐“主营业务”统一样式 */
.business-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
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

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #dbeafe;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
  font-weight: 400;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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

.section-content {
  padding: 0;
}

.governance-collapse {
  border: none;
}

.governance-collapse-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.governance-collapse-item:last-child {
  margin-bottom: 0;
}

.governance-collapse-item {
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.governance-collapse-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

.governance-collapse-item.is-active {
  border-color: #409eff;
  box-shadow: 0 4px 20px rgba(64, 158, 255, 0.15);
}

.governance-collapse-item.is-active:hover {
  box-shadow: 0 6px 24px rgba(64, 158, 255, 0.2);
}

.collapse-title {
  padding: 16px 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  background: #dbeafe;
  padding: 8px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 18px;
  color: #333;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
}

.content-wrapper {
  padding: 20px;
  background: #fafafa;
  overflow: visible;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
}

.empty-state-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 16px;
}

.empty-state-text {
  color: #909399;
}

.empty-state-text p {
  margin: 4px 0;
  font-size: 14px;
}

:deep(.el-collapse-item__header) {
  height: auto;
}

:deep(.el-collapse-item__header:hover) {
  background: #f0f0f0;
}

:deep(.el-collapse-item__arrow) {
  transition: transform 0.25s ease;
  color: #909399;
  font-size: 16px;
  margin-right: 16px;
}

:deep(.el-collapse-item.is-active .el-collapse-item__arrow) {
  color: #409eff;
  transform: rotate(90deg);
}

:deep(.el-collapse-item__header) {
  padding: 16px 20px;
  background: #fafafa;
  border-bottom: 1px solid #e0e0e0;
}

:deep(.el-collapse-item__content) {
  padding: 0;
  background: #fff;
}

:deep(.el-collapse-item__wrap) {
  border: none;
}

:deep(.el-collapse-item.is-active .el-collapse-item__header) {
  background: #f0f9ff;
  border-bottom-color: #409eff;
}

/* --- Enhanced spacing and responsive tweaks --- */
.collapse-title {
  min-height: 56px;
}

.header-left {
  gap: 14px;
}

.header-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Subtle icon emphasis on hover */
:deep(.el-collapse-item__header:hover) .header-icon {
  filter: brightness(1.05);
}

/* Disabled state for empty panels */
.governance-collapse-item.is-disabled :deep(.el-collapse-item__header) {
  opacity: 0.7;
  cursor: not-allowed;
  background: #f8f9fa;
}

.governance-collapse-item.is-disabled .header-icon {
  background: #f0f2f5;
  color: #c0c4cc;
}

.governance-collapse-item.is-disabled .header-title {
  color: #c0c4cc;
}

.governance-collapse-item.is-disabled .header-subtitle {
  color: #d3d4d6;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .header-icon { width: 32px; height: 32px; border-radius: 8px; }
  .header-title { font-size: 16px; }
  .header-subtitle { display: none; }
}

/* Header content truncation and arrow alignment */
.header-content {
  min-width: 0;
}

.header-title,
.header-subtitle {
  max-width: 100%;
}

:deep(.el-collapse-item__header) {
  display: flex;
  align-items: stretch;
}

:deep(.el-collapse-item__arrow) {
  margin-left: auto;
}
</style>
