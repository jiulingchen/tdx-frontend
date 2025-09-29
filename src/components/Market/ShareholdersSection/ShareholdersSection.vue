<template>
  <div class="shareholders-section">
    <!-- 子组件区域 -->
    <div class="sub-components">
      <!-- 控股股东与实际控制人 -->
      <ControllingShareholders 
        :symbol="props.symbol" 
        :market="props.market" 
        :limit="props.limit"
      />

      <!-- 股东增减持计划 -->
      <ShareholderPlans 
        :symbol="props.symbol" 
        :market="props.market" 
        :limit="props.limit"
      />

      <!-- 股东持股变动 -->
      <ShareholderChanges 
        :symbol="props.symbol" 
        :market="props.market" 
        :limit="props.limit"
      />

      <!-- 股东变化 -->
      <ShareholderVariations 
        :symbol="props.symbol" 
        :market="props.market" 
        :limit="props.limit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ShareholdersSectionProps } from '../../../modules/market/types/shareholdersTypes'
import ControllingShareholders from './ControllingShareholders/index.vue'
import ShareholderPlans from './ShareholderPlans/ShareholderPlans.vue'
import ShareholderChanges from './ShareholderChanges/ShareholderChanges.vue'
import ShareholderVariations from './ShareholderVariations/index.vue'

// Props
const props = defineProps<ShareholdersSectionProps>()

// 调试日志
console.log('股东研究父组件props:', props)
</script>

<style scoped>
/* 股东研究组件容器样式 */
</style>
