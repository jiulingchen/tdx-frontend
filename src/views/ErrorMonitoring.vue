<template>
  <ComingSoon
    page-id="errormonitoring"
    icon="🔍"
    :title="$t('modules.errors.title')"
    :description="$t('modules.errors.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/ErrorMonitoring.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
