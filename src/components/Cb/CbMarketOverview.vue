<template>
  <div class="cb-market-overview-container">
    <CbMarketOverviewSection 
      :overview="overviewData"
      @refresh="handleRefresh"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useCbMarketOverview } from '@/modules/cb/useCbMarketOverview'
import CbMarketOverviewSection from './CbMarketOverviewSection.vue'

// 使用组合式函数
const { 
  loading, 
  error, 
  overview, 
  hasData, 
  fetchOverview, 
  refresh 
} = useCbMarketOverview()

// 计算属性
const overviewData = computed(() => overview.value || {
  totalCount: 0,
  avgConversionPremium: 0,
  avgBondYield: 0,
  shCount: 0,
  szCount: 0,
  topGainers: [],
  topLosers: []
})

// 方法
const handleRefresh = () => {
  refresh()
}

// 生命周期
onMounted(() => {
  fetchOverview()
})
</script>

<style scoped>
.cb-market-overview-container {
  width: 100%;
}
</style>