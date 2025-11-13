<template>
  <div class="market-page factor-microstructure-page">
    <PageHeader
      :title="$t('modules.factor_microstructure.title')"
      :subtitle="$t('modules.factor_microstructure.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <el-col :span="24" :md="6">
          <MicrostructureControls
            :loading="loading"
            :auto-refresh="autoRefresh"
            :refresh-interval="refreshInterval"
            :symbol="symbol"
            :symbol-options="symbolOptions"
            :interval="interval"
            :interval-options="intervalOptions"
            @toggle-auto="toggleAutoRefresh"
            @update:refreshInterval="updateRefreshInterval"
            @update:symbol="updateSymbol"
            @update:interval="updateInterval"
            @refresh="refresh"
          />
        </el-col>
        <el-col :span="24" :md="18">
          <MicrostructureSummary
            :summary="summary"
            :last-updated="lastUpdated"
            :imbalance-text="imbalanceText"
            :error="error"
          />

          <el-row :gutter="20" class="top-row">
            <el-col :span="24" :md="14">
              <OrderFlowChart :flow="orderFlow" :loading="loading" />
            </el-col>
            <el-col :span="24" :md="10">
              <ImpactCurveChart :curve="impactCurve" :loading="loading" />
            </el-col>
          </el-row>

          <el-row :gutter="20" class="middle-row">
            <el-col :span="24" :md="12">
              <DepthSnapshotTable :depth="formattedDepth" :loading="loading" />
            </el-col>
            <el-col :span="24" :md="12">
              <VenueLiquidityTable :venues="venues" :loading="loading" />
            </el-col>
          </el-row>

          <el-row :gutter="20" class="bottom-row">
            <el-col :span="24" :md="14">
              <MicrostructureAlertTimeline :alerts="alerts" :loading="loading" />
            </el-col>
            <el-col :span="24" :md="10">
              <el-card shadow="never" class="placeholder-card">
                <template #header>
                  <div class="card-header">
                    <span class="card-title">分析建议</span>
                  </div>
                </template>
                <ul class="suggestions">
                  <li>关注卖方主动量偏强，短期可能出现价格压力，可考虑分批执行。</li>
                  <li>冲击成本在 8-10bps 区间时，可启用 TWAP / POV 模板降低滑点。</li>
                  <li>价差收窄阶段适宜进行反向做市，尤其在主板与深市之间。</li>
                </ul>
              </el-card>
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
import MicrostructureControls from '@/components/System/Microstructure/MicrostructureControls.vue'
import MicrostructureSummary from '@/components/System/Microstructure/MicrostructureSummary.vue'
import DepthSnapshotTable from '@/components/System/Microstructure/DepthSnapshotTable.vue'
import OrderFlowChart from '@/components/System/Microstructure/OrderFlowChart.vue'
import ImpactCurveChart from '@/components/System/Microstructure/ImpactCurveChart.vue'
import VenueLiquidityTable from '@/components/System/Microstructure/VenueLiquidityTable.vue'
import MicrostructureAlertTimeline from '@/components/System/Microstructure/MicrostructureAlertTimeline.vue'
import { useMicrostructureAnalysis } from '@/modules/system/composables/useMicrostructureAnalysis'
import '@/assets/styles/components/Common/FactorMicrostructureDataService.css'

const router = useRouter()
const { t } = useI18n()

const headerTags = computed(() => [
  { type: 'primary' as const, text: '流动性' },
  { type: 'success' as const, text: '冲击成本' },
  { type: 'warning' as const, text: '订单倾向' },
])

const {
  loading,
  error,
  summary,
  orderFlow,
  impactCurve,
  venues,
  alerts,
  lastUpdated,
  symbol,
  symbolOptions,
  interval,
  intervalOptions,
  autoRefresh,
  refreshInterval,
  formattedDepth,
  imbalanceText,
  refresh,
  toggleAutoRefresh,
  updateRefreshInterval,
  updateSymbol,
  updateInterval,
} = useMicrostructureAnalysis()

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
.top-row,
.middle-row,
.bottom-row {
  margin-bottom: 20px;
}

.suggestions {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--el-text-color-secondary);
  line-height: 1.5;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.placeholder-card {
  border-radius: 12px;
  height: 100%;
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
