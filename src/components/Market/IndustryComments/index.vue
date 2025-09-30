<template>
  <div class="industry-comments">
    <div v-if="!symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center">
        <el-skeleton :rows="5" animated />
      </div>
      
      <div v-else-if="error" class="center">
        <el-alert :title="error" type="error" show-icon />
      </div>

      <div v-else>
        <!-- 投资者互动组件 -->
        <InvestorInteractions 
          :data="data?.investorInteractions || []"
          :loading="loading"
        />

        <!-- 业内点评组件 -->
        <IndustryCommentsSection 
          :data="data?.industryComments || []"
          :loading="loading"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { ElSkeleton, ElEmpty, ElAlert } from 'element-plus'
import { useIndustryComments } from '../../../modules/market/industryComments'
import type { IndustryCommentsProps } from '../../../modules/market/types/industryCommentsTypes'
import InvestorInteractions from './InvestorInteractions.vue'
import IndustryCommentsSection from './IndustryCommentsSection.vue'

// Props
const props = defineProps<IndustryCommentsProps>()

// 使用业内点评数据
const { loading, error, data, fetchData } = useIndustryComments(props)

// 监听props变化，重新获取数据
watch(() => [props.symbol, props.market], () => {
  if (props.symbol && props.market) {
    fetchData()
  }
}, { immediate: true })

// 组件挂载时获取数据
onMounted(() => {
  if (props.symbol && props.market) {
    fetchData()
  }
})
</script>

<style scoped>
.industry-comments {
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
</style>
