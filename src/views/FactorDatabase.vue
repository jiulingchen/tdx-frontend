<template>
  <ComingSoon
    page-id="factordatabase"
    icon="🗃️"
    :title="$t('modules.factor_database.title')"
    :description="$t('modules.factor_database.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/FactorDatabase.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
