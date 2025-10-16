<template>
  <div class="preview-container">
    <el-page-header @back="goBack" title="返回">
      <template #content>
        <span class="preview-title">K线图组件预览</span>
      </template>
    </el-page-header>

    <div class="preview-content">
      <KlineChartSection
        :symbol="symbol"
        :name="stockName"
        :k-category="kCategory"
        :bars="klineData"
        :loading="loading"
        :error="error"
        @update:k-category="handleCategoryChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useKlineChartPreview } from '@/modules/market/composables/klineChartPreviewComposable'
import KlineChartSection from '../components/Market/KlineChartSection.vue'
import '@/assets/styles/views/KlineChartPreview.css'

const {
  symbol,
  stockName,
  kCategory,
  klineData,
  loading,
  error,
  goBack,
  handleCategoryChange
} = useKlineChartPreview()
</script>
