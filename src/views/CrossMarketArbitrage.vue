<template>
  <ComingSoon
    page-id="crossmarketarbitrage"
    icon="🌐"
    :title="$t('modules.cross_market_arbitrage.title')"
    :description="$t('modules.cross_market_arbitrage.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/CrossMarketArbitrage.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
