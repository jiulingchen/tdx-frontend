<template>
  <div class="research-reports">
    <div v-if="!symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center">
        <div class="loading-content">
          <el-icon class="loading-icon"><Loading /></el-icon>
          <p class="loading-text">正在加载研究报告数据...</p>
          <el-skeleton :rows="3" animated />
        </div>
      </div>
      
      <div v-else-if="error" class="center">
        <el-alert :title="error" type="error" show-icon />
        <div v-if="error.includes('422')" class="api-notice">
          <el-alert 
            title="数据源状态" 
            type="info" 
            show-icon 
            :closable="false"
            style="margin-top: 16px;"
          >
            <template #default>
              <p>研究报告功能正在开发中。</p>
            </template>
          </el-alert>
        </div>
      </div>

      <div v-else-if="!data || (!hasRatingData && !hasSummaryData && !hasActivityData)" class="center">
        <el-empty description="暂无研究报告数据" />
      </div>

      <div v-else class="research-modules">
        <!-- 研报评级预测 -->
        <div class="research-section">
          <div class="section-header" @click="toggleRatingCollapse">
            <div class="header-left">
              <el-icon class="header-icon"><TrendCharts /></el-icon>
              <div class="header-content">
                <h3 class="header-title">研报评级预测</h3>
                <span class="header-subtitle">Research Rating Prediction</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isRatingCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isRatingCollapsed" class="section-content">
            <RatingPrediction 
              :loading="loading"
              :rating-data="data.ratingData"
            />
          </div>
        </div>

        <!-- 研报摘要 -->
        <div class="research-section">
          <div class="section-header" @click="toggleSummaryCollapse">
            <div class="header-left">
              <el-icon class="header-icon"><Document /></el-icon>
              <div class="header-content">
                <h3 class="header-title">研报摘要</h3>
                <span class="header-subtitle">Research Summary</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isSummaryCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isSummaryCollapsed" class="section-content">
            <ResearchSummary 
              :loading="loading"
              :summary-data="data.summaryData"
            />
          </div>
        </div>

        <!-- 调研活动信息 -->
        <div class="research-section">
          <div class="section-header" @click="toggleActivityCollapse">
            <div class="header-left">
              <el-icon class="header-icon"><Calendar /></el-icon>
              <div class="header-content">
                <h3 class="header-title">调研活动信息</h3>
                <span class="header-subtitle">Research Activity</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isActivityCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isActivityCollapsed" class="section-content">
            <ResearchActivity 
              :loading="loading"
              :activity-data="data.activityData"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch, ref, computed, defineAsyncComponent, nextTick } from 'vue'
import { ElSkeleton, ElEmpty, ElAlert, ElIcon } from 'element-plus'
import { TrendCharts, Document, Calendar, ArrowDown, Loading } from '@element-plus/icons-vue'
import { useResearchReports } from '../../../modules/market/researchReports'
import type { ResearchReportsProps } from '../../../modules/market/types/researchReportsTypes'

// 懒加载组件
const RatingPrediction = defineAsyncComponent({
  loader: () => import('./RatingPrediction.vue'),
  loadingComponent: ElSkeleton,
  delay: 200,
  timeout: 3000
})

const ResearchSummary = defineAsyncComponent({
  loader: () => import('./ResearchSummary.vue'),
  loadingComponent: ElSkeleton,
  delay: 200,
  timeout: 3000
})

const ResearchActivity = defineAsyncComponent({
  loader: () => import('./ResearchActivity.vue'),
  loadingComponent: ElSkeleton,
  delay: 200,
  timeout: 3000
})
import { performanceMonitor } from '../../../utils/performanceUtils'

// Props
const props = defineProps<ResearchReportsProps>()

// 使用研究报告数据
const { loading, error, data, fetchData } = useResearchReports(props)

// 折叠状态管理
const isRatingCollapsed = ref(false)
const isSummaryCollapsed = ref(false)
const isActivityCollapsed = ref(false)

// 计算属性：检查各模块是否有数据
const hasRatingData = computed(() => {
  if (!data.value?.ratingData) return false
  const ratingData = data.value.ratingData
  return (
    ratingData.comprehensiveRating?.length > 0 ||
    ratingData.researchReports?.length > 0 ||
    ratingData.earningsForecast?.length > 0 ||
    ratingData.profitForecast?.length > 0
  )
})

const hasSummaryData = computed(() => {
  return (data.value?.summaryData?.summaries?.length ?? 0) > 0
})

const hasActivityData = computed(() => {
  return (data.value?.activityData?.activities?.length ?? 0) > 0
})

// 折叠切换函数
const toggleRatingCollapse = () => {
  isRatingCollapsed.value = !isRatingCollapsed.value
}

const toggleSummaryCollapse = () => {
  isSummaryCollapsed.value = !isSummaryCollapsed.value
}

const toggleActivityCollapse = () => {
  isActivityCollapsed.value = !isActivityCollapsed.value
}

// 监听数据变化，自动折叠无数据的模块 - 优化版
watch([hasRatingData, hasSummaryData, hasActivityData], async () => {
  await nextTick()
  
  if (!hasRatingData.value) {
    isRatingCollapsed.value = true
  } else {
    isRatingCollapsed.value = false
  }
  
  if (!hasSummaryData.value) {
    isSummaryCollapsed.value = true
  } else {
    isSummaryCollapsed.value = false
  }
  
  if (!hasActivityData.value) {
    isActivityCollapsed.value = true
  } else {
    isActivityCollapsed.value = false
  }
}, { immediate: true })

// 监听props变化，重新获取数据 - 优化版
watch(() => [props.symbol, props.market], async (newValues, oldValues) => {
  // 只有当symbol或market真正改变时才重新获取数据
  if (newValues[0] !== oldValues?.[0] || newValues[1] !== oldValues?.[1]) {
    if (props.symbol && props.market) {
      await nextTick()
      fetchData()
    }
  }
}, { immediate: true })

// 组件挂载时获取数据
onMounted(() => {
  performanceMonitor.startTimer('componentLoad')
  
  if (props.symbol && props.market) {
    fetchData()
  }
  
  const loadTime = performanceMonitor.endTimer('componentLoad')
  performanceMonitor.recordComponentLoad(loadTime)
})
</script>

<style scoped>
.research-reports {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100%;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 20px;
}

.loading-icon {
  font-size: 32px;
  color: #409eff;
  animation: spin 1s linear infinite;
}

.loading-text {
  color: #666;
  font-size: 14px;
  margin: 0;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.research-modules {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 研究报告模块样式 */
.research-section {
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

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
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

.section-content {
  padding: 0;
}

.api-notice {
  margin-top: 16px;
}

.api-notice code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .research-reports {
    padding: 12px;
  }
  
  .research-modules {
    gap: 16px;
  }
}
</style>
