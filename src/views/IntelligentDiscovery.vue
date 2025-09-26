<template>
  <ComingSoon
    page-id="intelligentdiscovery"
    icon="🧠"
    :title="$t('modules.intelligent_discovery.title')"
    :description="$t('modules.intelligent_discovery.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/IntelligentDiscovery.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
