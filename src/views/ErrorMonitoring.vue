<template>
  <div class="market-page error-monitoring-page">
    <PageHeader
      :title="$t('modules.errors.title')"
      :subtitle="$t('modules.errors.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <el-col :span="24" :md="6">
          <ErrorMonitoringControls
            :loading="loading"
            :auto-refresh="autoRefresh"
            :refresh-interval="refreshInterval"
            :severity="severity"
            :severity-options="severityOptions"
            :range="range"
            :range-options="rangeOptions"
            @toggle-auto="toggleAutoRefresh"
            @update:refreshInterval="updateRefreshInterval"
            @update:severity="updateSeverity"
            @update:range="updateRange"
            @refresh="refresh"
          />
        </el-col>
        <el-col :span="24" :md="18">
          <ErrorSummaryOverview
            :summary="summary"
            :last-updated="lastUpdated"
            :resolved-rate-text="resolvedRateText"
            :error="error"
          />

          <el-row :gutter="20" class="top-row">
            <el-col :span="24" :md="14">
              <ErrorTrendChart :trend="trend" :loading="loading" />
            </el-col>
            <el-col :span="24" :md="10">
              <ErrorCategoryChart :categories="categories" :loading="loading" />
            </el-col>
          </el-row>

          <ServiceHealthBoard :services="services" :loading="loading" />
          <ErrorEventTable :events="filteredEvents" :loading="loading" />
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
import { PageHeader } from '@/components/Common/PageHeader'
import ErrorMonitoringControls from '@/components/System/Errors/ErrorMonitoringControls.vue'
import ErrorSummaryOverview from '@/components/System/Errors/ErrorSummaryOverview.vue'
import ErrorTrendChart from '@/components/System/Errors/ErrorTrendChart.vue'
import ErrorCategoryChart from '@/components/System/Errors/ErrorCategoryChart.vue'
import ServiceHealthBoard from '@/components/System/Errors/ServiceHealthBoard.vue'
import ErrorEventTable from '@/components/System/Errors/ErrorEventTable.vue'
import { useErrorMonitoring } from '@/modules/system/composables/useErrorMonitoring'
import '@/assets/styles/components/Common/ErrorMonitoringDataService.css'

const router = useRouter()
const { t } = useI18n()

const headerTags = computed(() => [
  { type: 'primary' as const, text: '异常巡检' },
  { type: 'warning' as const, text: '告警汇总' },
  { type: 'danger' as const, text: '实时处理' },
])

const {
  loading,
  error,
  summary,
  trend,
  categories,
  services,
  filteredEvents,
  lastUpdated,
  severity,
  severityOptions,
  range,
  rangeOptions,
  autoRefresh,
  refreshInterval,
  resolvedRateText,
  refresh,
  toggleAutoRefresh,
  updateRefreshInterval,
  updateSeverity,
  updateRange,
} = useErrorMonitoring()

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

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.top-row {
  margin-bottom: 20px;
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
