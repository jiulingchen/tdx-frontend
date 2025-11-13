<template>
  <div class="market-page factor-risk-page">
    <PageHeader
      :title="$t('modules.factor_risk.title')"
      :subtitle="$t('modules.factor_risk.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 风险指标卡片 -->
      <FactorRiskMetrics
        :metrics="riskMetrics"
        :loading="loading"
      />

      <!-- 因子暴露表格 -->
      <el-card shadow="never" class="factor-risk-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">因子暴露监控</span>
          </div>
        </template>
        <FactorExposureTable
          :exposures="filteredExposures"
          :loading="loading"
          :keyword="keyword"
          :selected-factor="selectedFactor"
          :factors="factors"
          @update:keyword="keyword = $event"
          @update:selectedFactor="selectedFactor = $event"
          @search="handleSearch"
          @refresh="handleRefresh"
        />
      </el-card>

      <!-- 行业暴露和相关性矩阵 -->
      <div class="risk-grid">
        <IndustryExposureTable
          :exposures="industryExposures"
          :loading="loading"
        />

        <FactorCorrelationMatrix
          :correlations="correlationMatrix"
          :loading="loading"
        />
      </div>
    </div>

    <!-- 回到顶部按钮 -->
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
import FactorRiskMetrics from '@/components/Factor/FactorRiskMetrics.vue'
import FactorExposureTable from '@/components/Factor/FactorExposureTable.vue'
import IndustryExposureTable from '@/components/Factor/IndustryExposureTable.vue'
import FactorCorrelationMatrix from '@/components/Factor/FactorCorrelationMatrix.vue'
import { useFactorRiskControl } from '@/modules/factor/composables/useFactorRiskControl'
import '@/assets/styles/components/Common/FactorRiskDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '暴露监控' },
  { type: 'success' as const, text: '风格归因' },
  { type: 'warning' as const, text: '中性化约束' }
])

// 使用因子风险控制组合式函数
const {
  loading,
  factors,
  factorExposures,
  industryExposures,
  riskMetrics,
  correlationMatrix,
  selectedFactor,
  keyword,
  filteredExposures,
  loadFactors,
  loadFactorExposures,
  handleSearch,
  handleFactorChange
} = useFactorRiskControl()

// 回到顶部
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

async function handleRefresh() {
  await Promise.all([
    loadFactors(),
    loadFactorExposures(selectedFactor.value || undefined)
  ])
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadFactors(),
    loadFactorExposures()
  ])
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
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

.risk-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(600px, 1fr));
  gap: 24px;
}

/* 回到顶部按钮样式 */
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

/* 响应式设计 */
@media (max-width: 1200px) {
  .risk-grid {
    grid-template-columns: 1fr;
  }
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
