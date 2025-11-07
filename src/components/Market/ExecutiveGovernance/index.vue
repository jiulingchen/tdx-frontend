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
import { ref, computed, watch, defineAsyncComponent, nextTick, onMounted } from 'vue'
import { Loading, TrendCharts, User, OfficeBuilding, ArrowDown, Document } from '@element-plus/icons-vue'
// 使用动态导入获取 composable，避免直接依赖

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

// 直接同步导入 composable，因为 composable 必须在 setup 的同步上下文中调用才能注册生命周期钩子
// 虽然直接导入，但 composable 内部已经使用了依赖注入，所以不会造成强耦合
import { useExecutiveGovernanceOptimized } from '@/modules/market/composables/useExecutiveGovernanceOptimized'

// 在 setup 的顶层同步调用 composable
const useExecutiveGovernanceOptimizedResult = useExecutiveGovernanceOptimized(props)

// 使用优化的composable
const {
  loading,
  error,
  data,
  rawContent,
  loadingProgress,
  refresh,
  hasData
} = useExecutiveGovernanceOptimizedResult

// 折叠状态 - 默认折叠，有数据时再展开
const isChangesCollapsed = ref(true)
const isListCollapsed = ref(true)
const isPartTimeCollapsed = ref(true)

const toggleCollapse = (key: 'changes' | 'list' | 'partTime') => {
  if (key === 'changes') isChangesCollapsed.value = !isChangesCollapsed.value
  if (key === 'list') isListCollapsed.value = !isListCollapsed.value
  if (key === 'partTime') isPartTimeCollapsed.value = !isPartTimeCollapsed.value
}

// 优化的数据检查计算属性 - 与ExecutiveChanges组件逻辑保持一致
const hasExecutiveChangesData = computed(() => {
  if (!rawContent.value) return false
  
  // 更精确的无数据检测 - 检查整个表格区域是否真的无数据
  const sectionMatch = rawContent.value.match(/【1\.高管及相关持股变动】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (sectionMatch) {
    const tableContent = sectionMatch[1] || ''
    const noDataKeywords = ['无数据', '暂无数据', '无变动', '暂无变动', '无记录', '暂无记录', '无持股变动', '暂无持股变动']
    
    // 只有在表格内容中检测到无数据关键词时才返回false
    if (noDataKeywords.some(keyword => tableContent.includes(keyword))) {
      return false
    }
  }
  
  // 检查是否包含持股变动表格结构
  const hasStructure = rawContent.value.includes('【1.高管及相关持股变动】') && 
                      rawContent.value.includes('┌') && 
                      rawContent.value.includes('└')
  
  if (!hasStructure) {
    return false
  }
  
  // 解析表格内容，检查是否有实际数据行
  const normalized = rawContent.value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u3000\t]+/g, ' ')
  
  const sectionMatch2 = normalized.match(/【1\.高管及相关持股变动】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (!sectionMatch2) {
    return false
  }
  
  const tableContent = sectionMatch2[1] || ''
  const lines = tableContent.split('\n').filter(line => {
    // 必须包含分隔符
    if (!line.includes('｜')) return false
    
    // 排除分隔线
    if (/^\s*[├─┼┴┬]+/.test(line.trim())) return false
    
    // 必须有数字（表示是数据行）
    if (!/\d/.test(line)) return false
    
    return true
  })
  
  // 检查是否有实际的数据行
  return lines.length > 0
})

const hasExecutiveListData = computed(() => {
  if (!rawContent.value) return false
  
  // 更精确的无数据检测 - 检查整个表格区域是否真的无数据
  const sectionMatch = rawContent.value.match(/【2\.高管列表】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (sectionMatch) {
    const tableContent = sectionMatch[1] || ''
    const noDataKeywords = ['无数据', '暂无数据', '无高管', '暂无高管', '无董事', '暂无董事', '无高管信息', '暂无高管信息']
    
    // 只有在表格内容中检测到无数据关键词时才返回false
    if (noDataKeywords.some(keyword => tableContent.includes(keyword))) {
      return false
    }
  }
  
  // 检查是否包含高管列表表格结构
  const hasStructure = rawContent.value.includes('【2.高管列表】') && 
                      rawContent.value.includes('┌') && 
                      rawContent.value.includes('└')
  
  if (!hasStructure) {
    return false
  }
  
  // 解析表格内容，检查是否有实际数据行
  const normalized = rawContent.value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u3000\t]+/g, ' ')
  
  const sectionMatch2 = normalized.match(/【2\.高管列表】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (!sectionMatch2) {
    return false
  }
  
  const tableContent = sectionMatch2[1] || ''
  const lines = tableContent.split('\n').filter(line => {
    // 必须包含分隔符
    if (!line.includes('｜')) return false
    
    // 排除分隔线
    if (/^\s*[├─┼┴┬]+/.test(line.trim())) return false
    
    // 排除表头（包含多个关键词的行）
    const headerKeywords = ['姓名', '性别', '公司职务', '学历', '薪酬', '持股数']
    const headerCount = headerKeywords.filter(keyword => line.includes(keyword)).length
    if (headerCount >= 3) return false
    
    // 必须有实际内容（不是空行或只有分隔符）
    const cols = line.split('｜').map(s => s.trim()).filter(Boolean)
    return cols.length >= 5 && !cols.join('').includes('合计')
  })
  
  // 检查是否有实际的数据行
  return lines.length > 0
})

const hasExecutivePartTimeData = computed(() => {
  if (!rawContent.value) return false
  
  // 更精确的无数据检测 - 检查整个表格区域是否真的无数据
  const sectionMatch = rawContent.value.match(/【3\.高管兼职】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (sectionMatch) {
    const tableContent = sectionMatch[1] || ''
    const noDataKeywords = ['无数据', '暂无数据', '无兼职', '暂无兼职', '无高管兼职', '暂无高管兼职']
    
    // 只有在表格内容中检测到无数据关键词时才返回false
    if (noDataKeywords.some(keyword => tableContent.includes(keyword))) {
      return false
    }
  }
  
  // 检查是否包含高管兼职表格结构
  const hasStructure = rawContent.value.includes('【3.高管兼职】') && 
                      rawContent.value.includes('┌') && 
                      rawContent.value.includes('└')
  
  if (!hasStructure) {
    return false
  }
  
  // 解析表格内容，检查是否有实际数据行
  const normalized = rawContent.value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u3000\t]+/g, ' ')
  
  const sectionMatch2 = normalized.match(/【3\.高管兼职】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (!sectionMatch2) {
    return false
  }
  
  const tableContent = sectionMatch2[1] || ''
  const lines = tableContent.split('\n').filter(line => {
    // 必须包含分隔符
    if (!line.includes('｜')) return false
    
    // 排除分隔线
    if (/^\s*[├─┼┴┬]+/.test(line.trim())) return false
    
    // 排除表头（包含多个关键词的行）
    const headerKeywords = ['姓名', '兼职单位', '兼职职务', '任期', '报酬']
    const headerCount = headerKeywords.filter(keyword => line.includes(keyword)).length
    if (headerCount >= 3) return false
    
    // 必须有实际内容（不是空行或只有分隔符）
    const cols = line.split('｜').map(s => s.trim()).filter(Boolean)
    return cols.length >= 3 && !cols.join('').includes('合计')
  })
  
  // 检查是否有实际的数据行
  return lines.length > 0
})

// 简化的折叠状态管理
const updateCollapseStates = () => {
  // 等待下一个tick确保数据更新完成
  nextTick(() => {
    if (!loading.value) {
      if (!hasData.value) {
        // 如果整体没有数据，确保所有模块都折叠
        isChangesCollapsed.value = true
        isListCollapsed.value = true
        isPartTimeCollapsed.value = true
      } else {
        // 如果有数据，根据各模块的数据状态设置折叠状态
        // 有数据时展开，无数据时折叠
        isChangesCollapsed.value = !hasExecutiveChangesData.value
        isListCollapsed.value = !hasExecutiveListData.value
        isPartTimeCollapsed.value = !hasExecutivePartTimeData.value
      }
    }
  })
}

// 监听股票切换
watch([() => props.symbol, () => props.market], () => {
  // 切换股票时，重置所有模块为折叠状态
  isChangesCollapsed.value = true
  isListCollapsed.value = true
  isPartTimeCollapsed.value = true
})

// 监听数据变化 - 这是最关键的监听器
watch([rawContent, data, loading], () => {
  // 当数据或加载状态变化时，更新折叠状态
  updateCollapseStates()
}, { immediate: true, deep: true })

// 监听各个数据检测结果
watch([hasExecutiveChangesData, hasExecutiveListData, hasExecutivePartTimeData], () => {
  updateCollapseStates()
}, { immediate: true })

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
