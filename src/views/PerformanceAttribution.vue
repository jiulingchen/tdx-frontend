<template>
  <div class="market-page performance-attribution-page">
    <PageHeader
      :title="$t('modules.performance_attribution.title')"
      :subtitle="$t('modules.performance_attribution.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <el-col :span="24" :md="6">
          <PerformanceAttributionControls
            :benchmark-options="benchmarkOptions"
            :grouping-options="groupingOptions"
            :benchmark="benchmark"
            :grouping="grouping"
            :date-range="dateRange"
            :loading="loading"
            @update:benchmark="handleBenchmarkChange"
            @update:grouping="handleGroupingChange"
            @update:dateRange="handleDateRangeChange"
            @refresh="refreshData"
            @reset="handleReset"
          />
        </el-col>
        <el-col :span="24" :md="18">
          <PerformanceAttributionSummary
            :summary="summary"
            :last-updated="lastUpdated"
          />

          <el-row :gutter="20" class="tables-row">
            <el-col :span="24" :md="12">
              <AttributionBreakdownTable
                title="因子贡献"
                :items="factorAttribution"
                :loading="loading"
                :show-allocation="true"
              />
            </el-col>
            <el-col :span="24" :md="12">
              <AttributionBreakdownTable
                title="行业贡献"
                :items="sectorAttribution"
                :loading="loading"
                :show-allocation="true"
                :show-weights="true"
              />
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="24">
              <AttributionBreakdownTable
                title="风格贡献"
                :items="styleAttribution"
                :loading="loading"
              />
            </el-col>
          </el-row>

          <PerformanceAttributionTimeline
            class="timeline-section"
            :timeline="timeline"
            :loading="loading"
          />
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CaretTop } from '@element-plus/icons-vue'
import { PageHeader } from '@/components/Common/PageHeader'
import PerformanceAttributionControls from '@/components/Risk/PerformanceAttributionControls.vue'
import PerformanceAttributionSummary from '@/components/Risk/PerformanceAttributionSummary.vue'
import AttributionBreakdownTable from '@/components/Risk/AttributionBreakdownTable.vue'
import PerformanceAttributionTimeline from '@/components/Risk/PerformanceAttributionTimeline.vue'
import { usePerformanceAttribution } from '@/modules/risk/composables/usePerformanceAttribution'
import '@/assets/styles/components/Common/PerformanceAttributionDataService.css'

const router = useRouter()
const { t } = useI18n()

const headerTags = computed(() => [
  { type: 'primary' as const, text: t('common.performance.allocation', '配置效应') },
  { type: 'success' as const, text: t('common.performance.selection', '选股效应') },
  { type: 'warning' as const, text: t('common.performance.interaction', '交互效应') }
])

const {
  loading,
  summary,
  factorAttribution,
  sectorAttribution,
  styleAttribution,
  timeline,
  lastUpdated,
  benchmarkOptions,
  groupingOptions,
  benchmark,
  grouping,
  dateRange,
  loadPerformanceAttribution,
  resetFilters,
} = usePerformanceAttribution()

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

function refreshData() {
  loadPerformanceAttribution()
}

function handleBenchmarkChange(val: string) {
  benchmark.value = val
  loadPerformanceAttribution()
}

function handleGroupingChange(val: 'factor' | 'sector' | 'style') {
  grouping.value = val
  loadPerformanceAttribution()
}

function handleDateRangeChange(val: [string, string] | []) {
  dateRange.value = val
  loadPerformanceAttribution()
}

function handleReset() {
  resetFilters()
  loadPerformanceAttribution()
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await loadPerformanceAttribution()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.tables-row {
  margin-top: 20px;
}

.timeline-section {
  margin-top: 20px;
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
