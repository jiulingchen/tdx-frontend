<template>
  <ComingSoon
    page-id="ml-factor-discovery"
    icon="🤖"
    :title="$t('modules.ml_discovery.title')"
    :description="$t('modules.ml_discovery.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/MlFactorDiscovery.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
