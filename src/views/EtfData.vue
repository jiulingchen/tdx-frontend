<template>
  <ComingSoon
    page-id="etf-data"
    icon="📊"
    :title="$t('modules.etf.title')"
    :description="$t('modules.etf.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/EtfData.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
