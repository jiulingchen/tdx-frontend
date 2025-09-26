<template>
  <ComingSoon
    page-id="multimarketadapter"
    icon="🌍"
    :title="$t('modules.multi_market.title')"
    :description="$t('modules.multi_market.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/MultiMarketAdapter.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
