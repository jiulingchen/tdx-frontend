<template>
  <ComingSoon
    page-id="performancemonitor"
    icon="📈"
    :title="$t('modules.performance.title')"
    :description="$t('modules.performance.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/PerformanceMonitor.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
