<template>
  <div class="kline-chart-preview">
    <el-page-header @back="goBack">
      <template #content>
        <div class="page-header-content">
          <h1 class="page-title">K线图组件预览</h1>
          <p class="page-subtitle">实时行情 · 技术分析 · 数据可视化</p>
        </div>
      </template>
    </el-page-header>

    <div class="preview-content">
      <el-skeleton v-if="loading" :rows="5" animated />
      <div v-else-if="error" class="error-state">
        <el-alert
          :title="error"
          type="error"
          :closable="false"
          show-icon
          class="error-alert"
        >
          <template #default>
            <el-button size="small" @click="fetchKlineData" type="primary">重试</el-button>
          </template>
        </el-alert>
      </div>
      <KlineChartSection
        v-else
        :symbol="symbol"
        :name="stockName"
        :k-category="kCategory"
        :bars="klineData"
        @update:k-category="handleCategoryChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { KlineChartSection } from '@/components/Common/KlineChart'
import '@/assets/styles/views/KlineChartPreview.css'

// 使用动态导入获取 composable，避免直接依赖
const useKlineChartPreviewResult = ref<any>(null)

// 初始化 composable（通过动态导入，避免直接依赖）
onMounted(async () => {
  const klineChartPreviewModule = await import('@/modules/market/composables/klineChartPreviewComposable').catch(() => null)
  if (klineChartPreviewModule?.useKlineChartPreview) {
    useKlineChartPreviewResult.value = klineChartPreviewModule.useKlineChartPreview()
  }
})

// 使用 composable（使用可选链，避免未初始化时出错）
const {
  symbol,
  stockName,
  kCategory,
  klineData,
  loading,
  error,
  goBack,
  handleCategoryChange,
  fetchKlineData
} = useKlineChartPreviewResult.value || {
  symbol: ref(''),
  stockName: ref(''),
  kCategory: ref('day'),
  klineData: ref([]),
  loading: ref(false),
  error: ref(null),
  fetchKlineData: async () => {},
  handleCategoryChange: () => {},
  goBack: () => {}
}
</script>