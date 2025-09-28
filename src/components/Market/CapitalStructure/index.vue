<template>
  <div class="capital-structure-container">
    <CapitalStructureSection 
      :data="capitalStructureData?.structure" 
      :loading="loading"
    />
    <CapitalChangesSection 
      :data="capitalStructureData?.changes || { data: [] }" 
      :loading="loading"
    />
    <RestrictedCirculationSection 
      :data="capitalStructureData?.restricted || { data: [] }" 
      :loading="loading"
    />
    <EquityIncentiveSection 
      :data="capitalStructureData?.incentives || { plans: [] }" 
      :loading="loading"
    />
  </div>
</template>

<script setup lang="ts">
import { watch, onMounted } from 'vue'
import { useCapitalStructure } from '@/modules/market/capitalStructure'
import CapitalStructureSection from './CapitalStructureSection.vue'
import CapitalChangesSection from './CapitalChangesSection.vue'
import RestrictedCirculationSection from './RestrictedCirculationSection.vue'
import EquityIncentiveSection from './EquityIncentiveSection.vue'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

// 正确解构 useCapitalStructure 返回的响应式数据
const { capitalStructureData, loading, fetchCapitalStructure } = useCapitalStructure(props)

console.log('CapitalStructure index.vue 中的数据:', { capitalStructureData, loading });

// 添加对股本变化数据的特别监控
watch(() => capitalStructureData.value?.changes, (newChanges) => {
  console.log('股本变化数据更新:', newChanges);
  if (newChanges && newChanges.data) {
    console.log('股本变化数据条目数:', newChanges.data.length);
    if (newChanges.data.length > 0) {
      console.log('第一条股本变化数据:', newChanges.data[0]);
    }
  }
});

// 添加对股权激励数据的特别监控
watch(() => capitalStructureData.value?.incentives, (newIncentives) => {
  console.log('股权激励数据更新:', newIncentives);
  if (newIncentives && newIncentives.plans) {
    console.log('股权激励方案数量:', newIncentives.plans.length);
    if (newIncentives.plans.length > 0) {
      console.log('第一个激励方案:', newIncentives.plans[0]);
    }
  }
});

watch(() => [props.symbol, props.market], () => {
  if (props.symbol && props.market) {
    fetchCapitalStructure(props.symbol, props.market)
  }
})

onMounted(() => {
  if (props.symbol && props.market) {
    fetchCapitalStructure(props.symbol, props.market)
  }
})
</script>

<style scoped>
.capital-structure-container {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

</style>