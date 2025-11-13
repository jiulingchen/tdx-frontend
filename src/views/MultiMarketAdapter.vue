<template>
  <div class="market-page multi-market-page">
    <PageHeader
      :title="$t('modules.multi_market.title')"
      :subtitle="$t('modules.multi_market.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <el-col :span="24" :md="6">
          <MultiMarketControls
            :loading="loading"
            :auto-refresh="autoRefresh"
            :refresh-interval="refreshInterval"
            :market-filter="marketFilter"
            :filter-options="filterOptions"
            :view-mode="viewMode"
            :view-options="viewOptions"
            @toggle-auto="toggleAutoRefresh"
            @update:refreshInterval="updateRefreshInterval"
            @update:filter="updateFilter"
            @update:viewMode="updateViewMode"
            @refresh="refresh"
          />
        </el-col>
        <el-col :span="24" :md="18">
          <MultiMarketSummary
            :summary="summary"
            :last-updated="lastUpdated"
            :market-health="marketHealth"
            :active-tasks="activeTasks"
            :error="error"
          />

          <component
            :is="viewMode === 'cards' ? MarketEndpointCards : MarketEndpointTable"
            :markets="filteredMarkets"
            :loading="loading"
          />

          <el-row :gutter="20" class="bottom-row">
            <el-col :span="24" :md="14">
              <IntegrationMetricChart
                :metrics="metrics"
                :loading="loading"
              />
            </el-col>
            <el-col :span="24" :md="10">
              <SyncTaskTable
                :tasks="syncTasks"
                :loading="loading"
              />
            </el-col>
          </el-row>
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
import MultiMarketControls from '@/components/System/MultiMarket/MultiMarketControls.vue'
import MultiMarketSummary from '@/components/System/MultiMarket/MultiMarketSummary.vue'
import MarketEndpointCards from '@/components/System/MultiMarket/MarketEndpointCards.vue'
import MarketEndpointTable from '@/components/System/MultiMarket/MarketEndpointTable.vue'
import SyncTaskTable from '@/components/System/MultiMarket/SyncTaskTable.vue'
import IntegrationMetricChart from '@/components/System/MultiMarket/IntegrationMetricChart.vue'
import { useMultiMarketAdapter } from '@/modules/system/composables/useMultiMarketAdapter'
import '@/assets/styles/components/Common/MultiMarketDataService.css'

const router = useRouter()
const { t } = useI18n()

const headerTags = computed(() => [
  { type: 'primary' as const, text: '跨市场接入' },
  { type: 'success' as const, text: '协议适配' },
  { type: 'warning' as const, text: '同步监控' },
])

const {
  loading,
  error,
  summary,
  syncTasks,
  metrics,
  lastUpdated,
  marketFilter,
  filterOptions,
  viewMode,
  viewOptions,
  autoRefresh,
  refreshInterval,
  filteredMarkets,
  marketHealth,
  activeTasks,
  refresh,
  toggleAutoRefresh,
  updateRefreshInterval,
  updateFilter,
  updateViewMode,
} = useMultiMarketAdapter()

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
.bottom-row {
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
