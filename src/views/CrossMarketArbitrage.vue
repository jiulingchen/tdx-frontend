<template>
  <div class="market-page cross-market-arbitrage-page">
    <PageHeader
      :title="$t('modules.cross_market_arbitrage.title')"
      :subtitle="$t('modules.cross_market_arbitrage.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <el-col :span="24" :md="6">
          <CrossMarketArbitrageControls
            :strategy-type="strategyType"
            :market-universe="marketUniverse"
            :max-pairs="maxPairs"
            :leverage="leverage"
            :spread-entry="spreadEntry"
            :spread-exit="spreadExit"
            :loading="loading"
            @update:strategyType="handleStrategyChange"
            @update:marketUniverse="handleUniverseChange"
            @update:maxPairs="handleMaxPairsChange"
            @update:leverage="handleLeverageChange"
            @update:spreadEntry="handleSpreadEntryChange"
            @update:spreadExit="handleSpreadExitChange"
            @refresh="refreshData"
            @reset="handleReset"
          />
        </el-col>
        <el-col :span="24" :md="18">
          <CrossMarketArbitrageSummary :summary="summary" />

          <ArbitragePairsTable :pairs="arbitragePairs" :loading="loading" />

          <el-row :gutter="20" class="bottom-row">
            <el-col :span="24" :md="12">
              <ArbitrageSignalTimeline :signals="signals" :loading="loading" />
            </el-col>
            <el-col :span="24" :md="12">
              <ArbitrageExecutionStats :stats="executionStats" :loading="loading" />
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CaretTop } from '@element-plus/icons-vue'
import { PageHeader } from '@/components/Common/PageHeader'
import CrossMarketArbitrageControls from '@/components/Risk/CrossMarketArbitrageControls.vue'
import CrossMarketArbitrageSummary from '@/components/Risk/CrossMarketArbitrageSummary.vue'
import ArbitragePairsTable from '@/components/Risk/ArbitragePairsTable.vue'
import ArbitrageSignalTimeline from '@/components/Risk/ArbitrageSignalTimeline.vue'
import ArbitrageExecutionStats from '@/components/Risk/ArbitrageExecutionStats.vue'
import { useCrossMarketArbitrage } from '@/modules/risk/composables/useCrossMarketArbitrage'
import '@/assets/styles/components/Common/CrossMarketArbitrageDataService.css'

const router = useRouter()
const { t } = useI18n()

const headerTags = computed(() => [
  { type: 'primary' as const, text: t('common.arbitrage.spread', '价差交易') },
  { type: 'success' as const, text: t('common.arbitrage.correlation', '高相关配对') },
  { type: 'warning' as const, text: t('common.arbitrage.execution', '执行效率') }
])

const {
  loading,
  summary,
  arbitragePairs,
  signals,
  executionStats,
  strategyType,
  marketUniverse,
  maxPairs,
  leverage,
  spreadEntry,
  spreadExit,
  loadArbitrageData,
  rebalancePortfolio,
  resetParameters,
} = useCrossMarketArbitrage()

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
  loadArbitrageData()
}

function handleStrategyChange(val: 'mean_reversion' | 'carry_trade' | 'stat_arb') {
  strategyType.value = val
  loadArbitrageData()
}

function handleUniverseChange(val: 'CN_A_H' | 'CN_US' | 'CN_HK' | 'Global_Equity') {
  marketUniverse.value = val
  loadArbitrageData()
}

function handleMaxPairsChange(val: number) {
  maxPairs.value = val
}

function handleLeverageChange(val: number) {
  leverage.value = val
}

function handleSpreadEntryChange(val: number) {
  spreadEntry.value = val
}

function handleSpreadExitChange(val: number) {
  spreadExit.value = val
}

async function handleReset() {
  resetParameters()
  await rebalancePortfolio()
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await loadArbitrageData()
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
