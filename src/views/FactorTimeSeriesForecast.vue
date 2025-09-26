<template>
  <ComingSoon
    page-id="factortimeseriesforecast"
    icon="📈"
    :title="$t('modules.factor_time_series_forecast.title')"
    :description="$t('modules.factor_time_series_forecast.description')"
  />
</template>

<script setup lang="ts">
import ComingSoon from '@/components/ComingSoon.vue'
import '@/assets/styles/views/FactorTimeSeriesForecast.css'
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>
