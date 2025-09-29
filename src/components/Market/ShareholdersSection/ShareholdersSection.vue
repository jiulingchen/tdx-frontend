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
import { onMounted } from 'vue'
import type { ShareholdersSectionProps } from '../../../modules/market/types/shareholdersTypes'
import { preloadShareholdersData } from '../../../modules/market/shareholdersApiManager'
import ControllingShareholders from './ControllingShareholders/index.vue'
import ShareholderPlans from './ShareholderPlans/ShareholderPlans.vue'
import ShareholderChanges from './ShareholderChanges/ShareholderChanges.vue'
import ShareholderVariations from './ShareholderVariations/index.vue'

// Props
const props = defineProps<ShareholdersSectionProps>()

// 预加载数据以提升响应速度
onMounted(() => {
  if (props.symbol && props.market) {
    // 后台预加载数据，不阻塞组件渲染
    preloadShareholdersData(props.symbol, props.market, props.limit || 1)
  }
})

</script>

<style scoped>
/* 股东研究组件容器样式 */
.shareholders-section {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100%;
}

.sub-components {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
