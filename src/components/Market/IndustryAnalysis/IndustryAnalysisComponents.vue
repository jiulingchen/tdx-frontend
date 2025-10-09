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
import { defineAsyncComponent } from 'vue'
import type { IndustryPositionData } from '@/modules/market/types/industryPositionTypes'
import type { IndustryAnalysisData } from '@/modules/market/types/industryAnalysisTypes'

// 懒加载组件
const IndustryPositionSection = defineAsyncComponent(() => 
  import('../IndustryPosition/IndustryPositionSection.vue')
)

const BelongingIndustrySection = defineAsyncComponent(() => 
  import('./BelongingIndustrySection.vue')
)

const IndustryTrendsSection = defineAsyncComponent(() => 
  import('./IndustryTrendsSection.vue')
)

interface Props {
  industryPositionData: IndustryPositionData | null
  industryAnalysisData: IndustryAnalysisData | null
  industryPositionLoading: boolean
  industryAnalysisLoading: boolean
}

defineProps<Props>()
</script>

<style scoped>
.industry-analysis-components {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
