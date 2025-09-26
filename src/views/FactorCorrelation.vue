<template>
  <ComingSoon
    page-id="factorcorrelation"
    icon="🔗"
    :title="$t('modules.factor_correlation.title')"
    :description="$t('modules.factor_correlation.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/FactorCorrelation.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
