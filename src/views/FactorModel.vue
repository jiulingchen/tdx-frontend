<template>
  <ComingSoon
    page-id="factor-model"
    icon="🔬"
    :title="$t('modules.model.title')"
    :description="$t('modules.model.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/FactorModel.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
