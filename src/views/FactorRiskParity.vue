<template>
  <ComingSoon
    page-id="factorriskparity"
    icon="⚖️"
    :title="$t('modules.factor_risk_parity.title')"
    :description="$t('modules.factor_risk_parity.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/FactorRiskParity.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
