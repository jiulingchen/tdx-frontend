<template>
  <ComingSoon
    page-id="streamingservice"
    icon="💫"
    :title="$t('modules.streaming.title')"
    :description="$t('modules.streaming.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/StreamingService.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
