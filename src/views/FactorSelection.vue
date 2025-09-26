<template>
  <ComingSoon
    page-id="factorselection"
    icon="🎯"
    :title="$t('modules.factor_selection.title')"
    :description="$t('modules.factor_selection.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/FactorSelection.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
