<template>
  <FinancialOverviewSection
    :overview="props.overview"
    type="stock"
    @refresh="handleRefresh"
  />
</template>

<script setup lang="ts">
import FinancialOverviewSection from './FinancialOverviewSection.vue'

// 定义与FinancialOverviewSection.vue中一致的接口
interface FinancialOverviewData {
  szCount: number
  shCount: number
  totalVolume: number
  totalAmount: number
}

// Props are used in the template to maintain type safety and avoid unused variable warnings
const props = withDefaults(defineProps<{
  overview?: FinancialOverviewData
}>(), {
  overview: () => ({
    szCount: 0,
    shCount: 0,
    totalVolume: 0,
    totalAmount: 0
  })
})

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const handleRefresh = () => {
  emit('refresh')
}
</script>