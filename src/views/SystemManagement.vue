<template>
  <ComingSoon
    page-id="system-management"
    icon="⚙️"
    :title="$t('modules.system.title')"
    :description="$t('modules.system.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/SystemManagement.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
