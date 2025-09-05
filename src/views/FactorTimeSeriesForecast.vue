<template>
  <div class="factortimeseriesforecast-page">
    <div class="page-header">
      <h1 class="page-title">
        <span class="title-icon">📈</span>
        {{ $t('modules.factor_time_series_forecast.title') }}
      </h1>
      <p class="page-description">{{ $t('modules.factor_time_series_forecast.description') }}</p>
    </div>

    <div class="page-content">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-card class="feature-card">
            <template #header>
              <div class="card-header">
                <span class="card-icon">📈</span>
                <span>{{ $t('modules.factor_time_series_forecast.title') }}</span>
              </div>
            </template>
            <div class="coming-soon">
              <div class="coming-soon-icon">🚧</div>
              <h3>{{ $t('common.loading') }}</h3>
              <p>{{ $t('modules.factor_time_series_forecast.description') }}</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>

<style scoped>
.factortimeseriesforecast-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  display: flex;
  align-items: center;
  font-size: 28px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin: 0 0 8px 0;
}

.title-icon {
  margin-right: 12px;
  font-size: 32px;
}

.page-description {
  color: var(--el-text-color-regular);
  font-size: 16px;
  margin: 0;
}

.feature-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  font-weight: 600;
}

.card-icon {
  margin-right: 8px;
  font-size: 18px;
}

.coming-soon {
  text-align: center;
  padding: 60px 20px;
  color: var(--el-text-color-secondary);
}

.coming-soon-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.coming-soon h3 {
  margin: 0 0 8px 0;
  color: var(--el-text-color-primary);
}

.coming-soon p {
  margin: 0;
  font-size: 14px;
}
</style>