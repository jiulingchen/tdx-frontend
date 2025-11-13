<template>
  <div class="market-page factor-forecast-page">
    <PageHeader
      :title="$t('modules.factor_time_series_forecast.title')"
      :subtitle="$t('modules.factor_time_series_forecast.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <el-col :span="24" :md="6">
          <ForecastControls
            :loading="loading"
            :auto-refresh="autoRefresh"
            :refresh-interval="refreshInterval"
            :factor="factor"
            :factor-options="factorOptions"
            :horizon="horizon"
            :horizon-options="horizonOptions"
            @toggle-auto="toggleAutoRefresh"
            @update:refreshInterval="updateRefreshInterval"
            @update:factor="updateFactor"
            @update:horizon="updateHorizon"
            @refresh="refresh"
            @retrain="handleRetrain"
          />
        </el-col>
        <el-col :span="24" :md="18">
          <ForecastSummary
            :summary="summary"
            :last-updated="lastUpdated"
            :active-model="activeModel"
            :signal-text="signalText"
            :error="error"
          />

          <ForecastSeriesChart :series="forecastSeries" :loading="loading" />

          <el-row :gutter="20" class="middle-row">
            <el-col :span="24" :md="12">
              <FeatureImportanceChart :features="featureImportance" :loading="loading" />
            </el-col>
            <el-col :span="24" :md="12">
              <ModelPerformanceTable :models="modelPerformance" :loading="loading" />
            </el-col>
          </el-row>

          <ScenarioProjectionCards :scenarios="scenarios" :loading="loading" />
        </el-col>
      </el-row>
    </div>

    <transition name="fade">
      <div v-show="showBackTop" class="back-top" @click="scrollToTop">
        <el-icon class="back-top-icon"><CaretTop /></el-icon>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CaretTop } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import ForecastControls from '@/components/System/Forecast/ForecastControls.vue'
import ForecastSummary from '@/components/System/Forecast/ForecastSummary.vue'
import ForecastSeriesChart from '@/components/System/Forecast/ForecastSeriesChart.vue'
import FeatureImportanceChart from '@/components/System/Forecast/FeatureImportanceChart.vue'
import ModelPerformanceTable from '@/components/System/Forecast/ModelPerformanceTable.vue'
import ScenarioProjectionCards from '@/components/System/Forecast/ScenarioProjectionCards.vue'
import { useFactorForecast } from '@/modules/system/composables/useFactorForecast'
import '@/assets/styles/components/Common/FactorTimeSeriesForecastDataService.css'

const router = useRouter()
const { t } = useI18n()

const headerTags = computed(() => [
  { type: 'primary' as const, text: '时序模型' },
  { type: 'success' as const, text: '特征贡献' },
  { type: 'warning' as const, text: '情景预测' },
])

const {
  loading,
  error,
  summary,
  forecastSeries,
  featureImportance,
  modelPerformance,
  scenarios,
  lastUpdated,
  factor,
  factorOptions,
  horizon,
  horizonOptions,
  autoRefresh,
  refreshInterval,
  activeModel,
  signalText,
  refresh,
  toggleAutoRefresh,
  updateRefreshInterval,
  updateFactor,
  updateHorizon,
} = useFactorForecast()

const showBackTop = ref(false)

const handleScroll = () => {
  showBackTop.value = window.scrollY > 300
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goBack = () => {
  router.back()
}

function handleRetrain() {
  // 占位：后续可调用后端触发训练接口
  ElMessage.info('已提交模型训练请求（示例）。')
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.middle-row {
  margin: 20px 0;
}

.back-top {
  position: fixed;
  right: 30px;
  bottom: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 1000;
}

.back-top:hover {
  transform: translateY(-2px);
}

.back-top-icon {
  color: white;
  font-size: 20px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .back-top {
    right: 20px;
    bottom: 20px;
    width: 45px;
    height: 45px;
  }

  .back-top-icon {
    font-size: 18px;
  }
}
</style>
