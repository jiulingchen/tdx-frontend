<template>
  <div class="industry-analysis-components">
    <!-- 行业地位组件 -->
    <IndustryPositionSection 
      :data="industryPositionData"
      :loading="industryPositionLoading"
    />
    
    <!-- 所属行业组件 -->
    <BelongingIndustrySection 
      :data="industryAnalysisData"
      :loading="industryAnalysisLoading"
    />
    
    <!-- 行业动态组件 -->
    <IndustryTrendsSection 
      :data="industryAnalysisData"
      :loading="industryAnalysisLoading"
    />
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, shallowRef, watchEffect, nextTick } from 'vue'
import type { IndustryPositionData } from '@/modules/market/types/industryPositionTypes'
import type { IndustryAnalysisData } from '@/modules/market/types/industryAnalysisTypes'

// 懒加载组件 - 使用shallowRef优化性能
const IndustryPositionSection = defineAsyncComponent({
  loader: () => import('../IndustryPosition/IndustryPositionSection.vue'),
  loadingComponent: () => import('element-plus').then(m => m.ElSkeleton),
  delay: 200,
  timeout: 3000
})

const BelongingIndustrySection = defineAsyncComponent({
  loader: () => import('./BelongingIndustrySection.vue'),
  loadingComponent: () => import('element-plus').then(m => m.ElSkeleton),
  delay: 200,
  timeout: 3000
})

const IndustryTrendsSection = defineAsyncComponent({
  loader: () => import('./IndustryTrendsSection.vue'),
  loadingComponent: () => import('element-plus').then(m => m.ElSkeleton),
  delay: 200,
  timeout: 3000
})

interface Props {
  industryPositionData: IndustryPositionData | null
  industryAnalysisData: IndustryAnalysisData | null
  industryPositionLoading: boolean
  industryAnalysisLoading: boolean
}

const props = defineProps<Props>()

// 使用shallowRef优化性能，避免深度响应式
const componentStates = shallowRef({
  positionLoaded: false,
  belongingLoaded: false,
  trendsLoaded: false
})

// 监听数据变化，优化组件加载状态
watchEffect(async () => {
  await nextTick()
  
  // 当数据可用时，标记组件为已加载
  if (props.industryPositionData && !props.industryPositionLoading) {
    componentStates.value.positionLoaded = true
  }
  
  if (props.industryAnalysisData && !props.industryAnalysisLoading) {
    componentStates.value.belongingLoaded = true
    componentStates.value.trendsLoaded = true
  }
})
</script>

<style scoped>
.industry-analysis-components {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
