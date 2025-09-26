<template>
  <ComingSoon
    page-id="factorsignal"
    icon="📡"
    :title="$t('modules.factor_signal.title')"
    :description="$t('modules.factor_signal.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/FactorSignal.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
