<template>
  <div class="business-analysis">
    <div v-if="!props.symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center">
        <div class="loading-content">
          <el-icon class="loading-icon"><Loading /></el-icon>
          <p class="loading-text">正在加载经营分析数据...</p>
          <el-skeleton :rows="3" animated />
        </div>
      </div>
      
      <!-- 骨架屏：在数据加载时显示 -->
      <div v-else-if="!isInitialized && !error" class="center">
        <div class="skeleton-content">
          <el-skeleton :rows="4" animated />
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

      <div v-else-if="!hasData" class="center">
        <el-empty description="暂无经营分析数据" />
      </div>

      <div v-else class="business-modules">
        <!-- 主营业务 -->
        <div class="business-section" v-if="mainBusinessData">
          <div class="section-header" @click="toggleCollapse('mainBusiness')">
            <div class="header-left">
              <el-icon class="header-icon"><TrendCharts /></el-icon>
              <div class="header-content">
                <h3 class="header-title">主营业务</h3>
                <span class="header-subtitle">Main Business</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isMainBusinessCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isMainBusinessCollapsed" class="section-content">
            <MainBusinessSection :data="mainBusinessData" />
          </div>
        </div>

        <!-- 主营构成分析 -->
        <div class="business-section" v-if="businessCompositionData">
          <div class="section-header" @click="toggleCollapse('businessComposition')">
            <div class="header-left">
              <el-icon class="header-icon"><PieChart /></el-icon>
              <div class="header-content">
                <h3 class="header-title">主营构成分析</h3>
                <span class="header-subtitle">Business Composition</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isBusinessCompositionCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isBusinessCompositionCollapsed" class="section-content">
            <BusinessCompositionSection :data="businessCompositionData" />
          </div>
        </div>

        <!-- 经营投资 -->
        <div class="business-section" v-if="businessInvestmentData">
          <div class="section-header" @click="toggleCollapse('businessInvestment')">
            <div class="header-left">
              <el-icon class="header-icon"><Money /></el-icon>
              <div class="header-content">
                <h3 class="header-title">经营投资</h3>
                <span class="header-subtitle">Business Investment</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isBusinessInvestmentCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isBusinessInvestmentCollapsed" class="section-content">
            <BusinessInvestmentSection :data="businessInvestmentData" />
          </div>
        </div>

        <!-- 关联企业经营状况 -->
        <div class="business-section" v-if="relatedCompaniesData">
          <div class="section-header" @click="toggleCollapse('relatedCompanies')">
            <div class="header-left">
              <el-icon class="header-icon"><OfficeBuilding /></el-icon>
              <div class="header-content">
                <h3 class="header-title">关联企业经营状况</h3>
                <span class="header-subtitle">Related Companies</span>
              </div>
            </div>
            <div class="header-right">
              <el-icon class="collapse-icon" :class="{ 'collapsed': isRelatedCompaniesCollapsed }">
                <ArrowDown />
              </el-icon>
            </div>
          </div>
          <div v-show="!isRelatedCompaniesCollapsed" class="section-content">
            <RelatedCompaniesSection :data="relatedCompaniesData" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, watch, nextTick, shallowRef } from 'vue'
import { ElSkeleton, ElEmpty, ElAlert, ElIcon } from 'element-plus'
import { TrendCharts, PieChart, Money, OfficeBuilding, ArrowDown, Loading } from '@element-plus/icons-vue'
// 直接同步导入 composables 和工具函数
import { useBusinessAnalysis } from '@/modules/market/businessAnalysis'
import { businessAnalysisPerformanceMonitor } from '@/modules/market/utils/businessAnalysisPerformance'
import { lazyLoadUtils } from '@/modules/market/utils/componentLazyLoader'
import type { BusinessAnalysisProps } from '@/modules/market/types/businessAnalysisTypes'

// Props
const props = withDefaults(defineProps<BusinessAnalysisProps>(), {
  limit: 1
})

// 在 setup 的顶层同步调用 composable，确保响应式数据正确
const businessAnalysisResult = useBusinessAnalysis(props)

// 直接从 composable 返回对象中访问属性，保持响应式
const {
  loading,
  error,
  hasData,
  mainBusinessData,
  businessCompositionData,
  businessInvestmentData,
  relatedCompaniesData,
  isInitialized,
  fetchData,
  refreshData,
  preloadPopularStocks
} = businessAnalysisResult

// 使用智能懒加载管理器创建组件
const MainBusinessSection = computed(() => {
  return lazyLoadUtils?.createHighPriorityComponent(
    'MainBusinessSection',
    () => import('./MainBusinessSection.vue')
  ) || (() => import('./MainBusinessSection.vue'))
})

const BusinessCompositionSection = computed(() => {
  return lazyLoadUtils?.createHighPriorityComponent(
    'BusinessCompositionSection',
    () => import('./BusinessCompositionSection.vue')
  ) || (() => import('./BusinessCompositionSection.vue'))
})

const BusinessInvestmentSection = computed(() => {
  return lazyLoadUtils?.createMediumPriorityComponent(
    'BusinessInvestmentSection',
    () => import('./BusinessInvestmentSection.vue')
  ) || (() => import('./BusinessInvestmentSection.vue'))
})

const RelatedCompaniesSection = computed(() => {
  return lazyLoadUtils?.createLowPriorityComponent(
    'RelatedCompaniesSection',
    () => import('./RelatedCompaniesSection.vue')
  ) || (() => import('./RelatedCompaniesSection.vue'))
})

// 折叠状态管理 - 使用shallowRef优化性能
const collapseStates = shallowRef({
  mainBusiness: false,
  businessComposition: false,
  businessInvestment: false,
  relatedCompanies: false
})

// 优化的折叠切换函数
const toggleCollapse = (section: keyof typeof collapseStates.value) => {
  collapseStates.value[section] = !collapseStates.value[section]
}

// 使用computed缓存计算结果
const isMainBusinessCollapsed = computed(() => collapseStates.value.mainBusiness)
const isBusinessCompositionCollapsed = computed(() => collapseStates.value.businessComposition)
const isBusinessInvestmentCollapsed = computed(() => collapseStates.value.businessInvestment)
const isRelatedCompaniesCollapsed = computed(() => collapseStates.value.relatedCompanies)

// 组件可见性检测
const isVisible = ref(false)
const observer = ref<IntersectionObserver | null>(null)

// 组件挂载后的初始化逻辑
onMounted(() => {
  // 设置 IntersectionObserver 监听组件可见性
  const element = document.querySelector('.business-analysis')
  if (element) {
    observer.value = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible.value = entry.isIntersecting
          if (entry.isIntersecting && !isInitialized.value) {
            // 组件可见时才开始加载数据
            businessAnalysisPerformanceMonitor?.startRender()
            fetchData()
          }
        })
      },
      { threshold: 0.1 }
    )
    observer.value.observe(element)
  }

  // 延迟预加载，避免影响初始渲染
  // 只在用户空闲时进行预加载
  setTimeout(() => {
    // 检查用户是否在页面上停留足够长时间
    const startTime = Date.now()
    const checkUserActivity = () => {
      const elapsed = Date.now() - startTime
      if (elapsed > 5000) { // 用户停留超过5秒才开始预加载
        // 只有在组件可见时才进行预加载
        if (isVisible.value) {
          try {
            // 并行预加载数据和组件
            Promise.allSettled([
              preloadPopularStocks(),
              lazyLoadUtils?.preloadBusinessAnalysisComponents()
            ])
          } catch (error) {
            // 预加载失败不影响主功能
          }
        }
      } else {
        // 继续检查
        setTimeout(checkUserActivity, 1000)
      }
    }
    checkUserActivity()
  }, 3000) // 初始延迟3秒
})

onUnmounted(() => {
  if (observer.value) {
    observer.value.disconnect()
  }
})

// 监听数据变化，自动折叠无数据的模块 - 使用shallow监听优化性能
watch([mainBusinessData, businessCompositionData, businessInvestmentData, relatedCompaniesData], async (newValues) => {
  await nextTick()
  
  // 批量更新状态，减少响应式更新次数
  const newStates = {
    mainBusiness: !newValues[0],
    businessComposition: !newValues[1],
    businessInvestment: !newValues[2],
    relatedCompanies: !newValues[3]
  }
  
  // 一次性更新所有状态
  collapseStates.value = newStates
  
  // 结束渲染监控
  businessAnalysisPerformanceMonitor?.endRender()
}, { immediate: true, flush: 'post' })

// 组件挂载时获取数据
// 仅在组件可见且有symbol和market时才获取数据
// 注意：这个逻辑已经在IntersectionObserver中处理了，避免重复调用
// onMounted(() => {
//   if (isVisible.value && props.symbol && props.market) {
//     fetchData()
//   }
// })
</script>

<style scoped>
.business-analysis {
  padding: 16px;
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

.business-modules {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 经营分析模块样式 */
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

/* 响应式设计 */
@media (max-width: 768px) {
  .business-analysis {
    padding: 12px;
  }
  
  .business-modules {
    gap: 16px;
  }
}
</style>
