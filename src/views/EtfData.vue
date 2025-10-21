<template>
  <div class="etf-data-page">
    <ComingSoon
      page-id="etf-data"
      icon="📊"
      :title="$t('modules.etf.title')"
      :description="$t('modules.etf.description')"
    />
    
    <!-- 价格监控 -->
    <PriceMonitorSection />
  </div>
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import { PriceMonitorSection } from '@/components/Common/PriceMonitor'
import '@/assets/styles/views/EtfData.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>

<style scoped>
.etf-data-page {
  padding: 20px;
}
</style>