<template>
  <ComingSoon
    page-id="convertible-bond"
    icon="📈"
    :title="$t('modules.cb.title')"
    :description="$t('modules.cb.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/ConvertibleBond.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
