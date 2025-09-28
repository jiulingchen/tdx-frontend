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

// 添加对股本变化数据的特别监控
watch(() => capitalStructureData.value?.changes, (newChanges) => {
  if (newChanges && newChanges.data) {
    if (newChanges.data.length > 0) {
      }
  }
});

// 添加对股权激励数据的特别监控
watch(() => capitalStructureData.value?.incentives, (newIncentives) => {
  if (newIncentives && newIncentives.plans) {
    if (newIncentives.plans.length > 0) {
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