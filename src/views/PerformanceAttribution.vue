<template>
  <ComingSoon
    page-id="performanceattribution"
    icon="📊"
    :title="$t('modules.performance_attribution.title')"
    :description="$t('modules.performance_attribution.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/PerformanceAttribution.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
