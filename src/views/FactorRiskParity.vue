<template>
  <div class="market-page factor-risk-parity-page">
    <PageHeader
      :title="$t('modules.factor_risk_parity.title')"
      :subtitle="$t('modules.factor_risk_parity.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <el-col :span="24" :md="6">
          <FactorRiskParityControls
            :methods="methods"
            :method="method"
            :target-volatility="targetVolatility"
            :leverage="leverage"
            :rebalance-frequency="rebalanceFrequency"
            :constraints="constraints"
            :loading="loading"
            @update:method="handleMethodChange"
            @update:targetVolatility="handleTargetVolChange"
            @update:leverage="handleLeverageChange"
            @update:rebalanceFrequency="handleRebalanceChange"
            @update-constraint="handleConstraintUpdate"
            @add-constraint="addConstraint"
            @remove-constraint="removeConstraint"
            @refresh="refreshData"
            @reset="handleReset"
          />
        </el-col>
        <el-col :span="24" :md="18">
          <RiskParitySummary
            :summary="summary"
            :last-updated="lastUpdated"
          />

          <RiskBudgetTable
            :items="riskBudget"
            :loading="loading"
            :total-risk-contribution="totalRiskContribution"
          />

          <el-row :gutter="20" class="scenario-row">
            <el-col :span="24" :md="12">
              <RiskScenarioTable
                :scenarios="scenarioResults"
                :loading="loading"
              />
            </el-col>
            <el-col :span="24" :md="12">
              <RiskParityTimeline
                :timeline="timeline"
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CaretTop } from '@element-plus/icons-vue'
import { PageHeader } from '@/components/Common/PageHeader'
import FactorRiskParityControls from '@/components/Risk/FactorRiskParityControls.vue'
import RiskParitySummary from '@/components/Risk/RiskParitySummary.vue'
import RiskBudgetTable from '@/components/Risk/RiskBudgetTable.vue'
import RiskScenarioTable from '@/components/Risk/RiskScenarioTable.vue'
import RiskParityTimeline from '@/components/Risk/RiskParityTimeline.vue'
import { useFactorRiskParity } from '@/modules/risk/composables/useFactorRiskParity'
import '@/assets/styles/components/Common/FactorRiskParityDataService.css'

const router = useRouter()
const { t } = useI18n()

const headerTags = computed(() => [
  { type: 'primary' as const, text: t('common.risk.risk_budget', '风险预算') },
  { type: 'success' as const, text: t('common.risk.diversification', '多元化') },
  { type: 'warning' as const, text: t('common.risk.tail_risk', '尾部风险') }
])

const {
  loading,
  summary,
  riskBudget,
  scenarioResults,
  timeline,
  lastUpdated,
  methods,
  method,
  targetVolatility,
  leverage,
  rebalanceFrequency,
  constraints,
  totalRiskContribution,
  loadMethods,
  loadRiskParityData,
  runRiskParityOptimization,
  updateConstraint,
  addConstraint,
  removeConstraint,
  resetParameters,
} = useFactorRiskParity()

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
  loadRiskParityData()
}

function handleMethodChange(val: string) {
  method.value = val
  loadRiskParityData()
}

function handleTargetVolChange(val: number) {
  targetVolatility.value = val
}

function handleLeverageChange(val: number) {
  leverage.value = val
}

function handleRebalanceChange(val: 'daily' | 'weekly' | 'monthly' | 'quarterly') {
  rebalanceFrequency.value = val
}

function handleConstraintUpdate(index: number, constraint: { factor_name: string; min_weight?: number; max_weight?: number }) {
  updateConstraint(index, constraint)
}

async function handleReset() {
  resetParameters()
  await runRiskParityOptimization()
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await loadMethods()
  await loadRiskParityData()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.scenario-row {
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
