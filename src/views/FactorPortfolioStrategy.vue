<template>
  <ComingSoon
    page-id="factorportfoliostrategy"
    icon="💼"
    :title="$t('modules.factor_portfolio_strategy.title')"
    :description="$t('modules.factor_portfolio_strategy.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/FactorPortfolioStrategy.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
