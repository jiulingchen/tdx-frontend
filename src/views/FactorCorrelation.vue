<template>
  <div class="market-page factor-correlation-page">
    <PageHeader
      :title="$t('modules.factor_correlation.title')"
      :subtitle="$t('modules.factor_correlation.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <!-- 左侧：分析配置面板 -->
        <el-col :span="24" :md="6">
          <CorrelationAnalysisPanel
            :factors="factors"
            :loading="loading"
            :selected-factors="selectedFactors"
            :analysis-method="analysisMethod"
            :start-date="startDate"
            :end-date="endDate"
            :window-size="windowSize"
            :min-correlation="minCorrelation"
            @update:selectedFactors="selectedFactors = $event"
            @update:analysisMethod="analysisMethod = $event"
            @update:startDate="startDate = $event"
            @update:endDate="endDate = $event"
            @update:windowSize="windowSize = $event"
            @update:minCorrelation="minCorrelation = $event"
            @calculate-matrix="handleCalculateMatrix"
            @calculate-rolling="handleCalculateRolling"
            @get-top-pairs="handleGetTopPairs"
            @diagnose-collinearity="handleDiagnoseCollinearity"
            @analyze-redundancy="handleAnalyzeRedundancy"
          />
        </el-col>

        <!-- 右侧：分析结果 -->
        <el-col :span="24" :md="18">
          <el-tabs v-model="activeTab" type="border-card">
            <!-- 相关性矩阵 -->
            <el-tab-pane label="相关性矩阵" name="matrix">
              <FactorCorrelationMatrix
                :correlations="filteredCorrelationMatrix"
                :loading="loading"
              />
            </el-tab-pane>

            <!-- 高相关性因子对 -->
            <el-tab-pane label="高相关性因子对" name="top-pairs">
              <TopCorrelationPairsTable
                :pairs="topPairs"
                :loading="loading"
              />
            </el-tab-pane>

            <!-- 共线性诊断 -->
            <el-tab-pane label="共线性诊断" name="collinearity">
              <CollinearityDiagnosticsTable
                :diagnostics="collinearityDiagnostics"
                :loading="loading"
              />
            </el-tab-pane>

            <!-- 冗余度分析 -->
            <el-tab-pane label="冗余度分析" name="redundancy">
              <RedundancyAnalysisTable
                :analysis="redundancyAnalysis"
                :loading="loading"
                @view-details="handleViewRedundancyDetails"
              />
            </el-tab-pane>
          </el-tabs>
        </el-col>
      </el-row>
    </div>

    <!-- 冗余度详情对话框 -->
    <el-dialog
      v-model="redundancyDetailVisible"
      title="冗余度详情"
      width="600px"
    >
      <div v-if="selectedRedundancyAnalysis" class="redundancy-detail">
        <div class="detail-item">
          <span class="detail-label">因子名称:</span>
          <span class="detail-value">{{ selectedRedundancyAnalysis.factor }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">冗余度得分:</span>
          <span class="detail-value">{{ selectedRedundancyAnalysis.redundancy_score.toFixed(4) }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">风险级别:</span>
          <el-tag :type="selectedRedundancyAnalysis.risk_level === 'high' ? 'danger' : selectedRedundancyAnalysis.risk_level === 'medium' ? 'warning' : 'success'" size="small">
            {{ selectedRedundancyAnalysis.risk_level === 'high' ? '高' : selectedRedundancyAnalysis.risk_level === 'medium' ? '中' : '低' }}
          </el-tag>
        </div>
        <el-divider />
        <div class="redundant-factors">
          <div class="sub-title">冗余因子列表</div>
          <el-table :data="selectedRedundancyAnalysis.redundant_factors" stripe style="width: 100%">
            <el-table-column prop="factor_name" label="因子名称" min-width="200" />
            <el-table-column prop="correlation" label="相关性" width="150" align="center">
              <template #default="{ row }">
                <span class="correlation-value">{{ row.correlation.toFixed(4) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="contribution" label="贡献度" width="150" align="center">
              <template #default="{ row }">
                <span class="contribution-value">{{ (row.contribution * 100).toFixed(2) }}%</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>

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
import CorrelationAnalysisPanel from '@/components/Factor/CorrelationAnalysisPanel.vue'
import FactorCorrelationMatrix from '@/components/Factor/FactorCorrelationMatrix.vue'
import TopCorrelationPairsTable from '@/components/Factor/TopCorrelationPairsTable.vue'
import CollinearityDiagnosticsTable from '@/components/Factor/CollinearityDiagnosticsTable.vue'
import RedundancyAnalysisTable from '@/components/Factor/RedundancyAnalysisTable.vue'
import { useFactorCorrelation, type RedundancyAnalysis } from '@/modules/factor/composables/useFactorCorrelation'
import '@/assets/styles/components/Common/FactorCorrelationDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '相关结构' },
  { type: 'success' as const, text: '冗余度分析' },
  { type: 'warning' as const, text: '共线性诊断' }
])

// 使用因子相关性分析组合式函数
const {
  loading,
  factors,
  correlationMatrix,
  topPairs,
  collinearityDiagnostics,
  redundancyAnalysis,
  selectedFactors,
  analysisMethod,
  startDate,
  endDate,
  windowSize,
  minCorrelation,
  filteredCorrelationMatrix,
  loadFactors,
  calculateCorrelationMatrix,
  getTopCorrelationPairs,
  diagnoseCollinearity,
  analyzeRedundancy
} = useFactorCorrelation()

// 标签页
const activeTab = ref('matrix')

// 冗余度详情
const redundancyDetailVisible = ref(false)
const selectedRedundancyAnalysis = ref<RedundancyAnalysis | null>(null)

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

async function handleCalculateMatrix() {
  try {
    await calculateCorrelationMatrix({
      factors: selectedFactors.value,
      method: analysisMethod.value,
      start_date: startDate.value || undefined,
      end_date: endDate.value || undefined
    })
    activeTab.value = 'matrix'
  } catch (error: any) {
    // 错误已在 calculateCorrelationMatrix 中处理
    console.error('计算相关性矩阵失败:', error)
  }
}

async function handleCalculateRolling() {
  // TODO: 实现滚动相关性计算和可视化

}

async function handleGetTopPairs() {
  try {
    await getTopCorrelationPairs({
      factors: selectedFactors.value,
      method: analysisMethod.value,
      start_date: startDate.value || undefined,
      end_date: endDate.value || undefined,
      min_correlation: minCorrelation.value
    })
    activeTab.value = 'top-pairs'
  } catch (error: any) {
    // 错误已在 getTopCorrelationPairs 中处理
    console.error('获取高相关性因子对失败:', error)
  }
}

async function handleDiagnoseCollinearity() {
  try {
    await diagnoseCollinearity(selectedFactors.value)
    activeTab.value = 'collinearity'
  } catch (error: any) {
    // 错误已在 diagnoseCollinearity 中处理
    console.error('共线性诊断失败:', error)
  }
}

async function handleAnalyzeRedundancy() {
  try {
    await analyzeRedundancy(selectedFactors.value)
    activeTab.value = 'redundancy'
  } catch (error: any) {
    // 错误已在 analyzeRedundancy 中处理
    console.error('冗余度分析失败:', error)
  }
}

function handleViewRedundancyDetails(analysis: RedundancyAnalysis) {
  selectedRedundancyAnalysis.value = analysis
  redundancyDetailVisible.value = true
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await loadFactors()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.redundancy-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.detail-label {
  color: var(--el-text-color-secondary);
  min-width: 100px;
}

.detail-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.redundant-factors {
  margin-top: 16px;
}

.sub-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 12px;
}

.correlation-value,
.contribution-value {
  color: var(--el-text-color-primary);
  font-weight: 500;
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
