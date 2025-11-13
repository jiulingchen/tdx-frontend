<template>
  <div class="market-page factor-model-page">
    <PageHeader
    :title="$t('modules.model.title')"
      :subtitle="$t('modules.model.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 标签页导航 -->
      <el-tabs v-model="activeTab" class="factor-model-tabs" @tab-change="handleTabChange">
        <!-- 因子库管理 -->
        <el-tab-pane label="因子库" name="library">
          <FactorLibrarySection
            :loading="loading.factors"
            :classifications="classifications"
            :factors="factorList"
            :page="factorListPage"
            :page-size="factorListPageSize"
            :total="factorListTotal"
            :keyword="factorListKeyword"
            :category="factorListCategory"
            @load-factors="handleLoadFactors"
            @load-classifications="handleLoadClassifications"
            @search="handleSearch"
            @category-change="handleCategoryChange"
            @page-change="handlePageChange"
            @size-change="handleSizeChange"
            @view-factor="handleViewFactor"
            @create-factor="handleCreateFactor"
            @edit-factor="handleEditFactor"
          />
        </el-tab-pane>

        <!-- 因子构造与标准化 -->
        <el-tab-pane label="因子构造" name="construction">
          <FactorConstructionSection
            :loading="constructionLoading"
            :factors="factors"
            :selected-factor="selectedFactor"
            @construct="handleConstructFactor"
            @standardize="handleStandardizeFactor"
            @compute="handleComputeFactor"
            @select-factor="handleSelectFactor"
          />
        </el-tab-pane>

        <!-- 模型训练与评估 -->
        <el-tab-pane label="模型训练" name="training">
          <ModelTrainingSection
            :loading="loading.training || loading.evaluation || modelListLoading"
            :factors="factors"
            :models="modelList"
            :training-tasks="trainingTasks"
            @train="handleTrainModel"
            @evaluate="handleEvaluateModel"
            @check-status="handleCheckTrainingStatus"
            @load-models="handleLoadModels"
          />
        </el-tab-pane>

        <!-- 因子回测 -->
        <el-tab-pane label="因子回测" name="backtest">
          <FactorBacktestSection
            :loading="loading.backtest"
            :factors="factors"
            :selected-factor="selectedFactor"
            :backtest-result="backtestResult"
            @run-backtest="handleRunBacktest"
            @get-performance="handleGetPerformance"
            @select-factor="handleSelectFactor"
          />
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 因子详情对话框 -->
    <FactorDetailDialog
      v-model:visible="factorDetailVisible"
      :factor="selectedFactor"
      @update="handleUpdateFactor"
    />

    <!-- 创建/编辑因子对话框 -->
    <FactorEditDialog
      v-model:visible="factorEditVisible"
      :factor="editingFactor"
      @save="handleSaveFactor"
    />

    <!-- 回到顶部按钮 -->
    <transition name="fade">
      <div v-show="showBackTop" class="back-top" @click="scrollToTop">
        <el-icon class="back-top-icon"><CaretTop /></el-icon>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CaretTop } from '@element-plus/icons-vue'
import { PageHeader } from '@/components/Common/PageHeader'
import { useFactorModel } from '@/modules/factor'
import type { Factor, FactorBacktestResult } from '@/modules/factor'
import FactorLibrarySection from '@/components/Factor/FactorLibrarySection.vue'
import FactorConstructionSection from '@/components/Factor/FactorConstructionSection.vue'
import ModelTrainingSection from '@/components/Factor/ModelTrainingSection.vue'
import FactorBacktestSection from '@/components/Factor/FactorBacktestSection.vue'
import FactorDetailDialog from '@/components/Factor/FactorDetailDialog.vue'
import FactorEditDialog from '@/components/Factor/FactorEditDialog.vue'
import '@/assets/styles/components/Common/FactorModelDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: t('modules.model.tag1', '因子库管理') },
  { type: 'success' as const, text: t('modules.model.tag2', '模型训练') },
  { type: 'warning' as const, text: t('modules.model.tag3', '因子回测') }
])

// 使用因子模型服务
const {
  // 状态
  loading,
  factors,
  classifications,
  selectedFactor,
  models,
  trainingTasks,
  factorList,
  factorListPage,
  factorListPageSize,
  factorListTotal,
  factorListKeyword,
  factorListCategory,
  constructionLoading,
  modelList,
  modelListLoading,
  
  // 方法
  loadFactors,
  loadClassifications,
  loadFactorInfo,
  createFactor,
  updateFactor,
  constructFactor,
  standardizeFactor,
  computeFactor,
  trainModel,
  getTrainingStatus,
  evaluateModel,
  loadModels,
  runBacktest,
  getPerformanceAnalysis
} = useFactorModel()

// 注意：暂时移除调试 watch，如果页面正常显示，可以重新添加
// 如果需要调试，可以在浏览器控制台中手动查看数据

// 页面状态
const activeTab = ref('library')
const showBackTop = ref(false)
const factorDetailVisible = ref(false)
const factorEditVisible = ref(false)
const editingFactor = ref<Partial<Factor> | null>(null)

// 滚动监听
const handleScroll = () => {
  showBackTop.value = window.scrollY > 300
}

// 回到顶部
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 返回
const goBack = () => {
  router.back()
}

// 因子库管理
const handleLoadFactors = async (params?: {
  category?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  await loadFactors(params)
}

const handleLoadClassifications = async () => {
  await loadClassifications()
}

const handleSearch = (keyword: string) => {
  factorListKeyword.value = keyword
  factorListPage.value = 1 // 搜索时重置到第一页
  loadFactors()
}

const handleCategoryChange = (category: string) => {
  factorListCategory.value = category
  loadFactors()
}

const handlePageChange = (page: number) => {
  factorListPage.value = page
  loadFactors()
}

const handleSizeChange = (size: number) => {
  factorListPageSize.value = size
  factorListPage.value = 1
  loadFactors()
}

const handleViewFactor = async (factorName: string) => {
  try {
    await loadFactorInfo(factorName)
    factorDetailVisible.value = true
  } catch (error: any) {
    // 错误已在 loadFactorInfo 中处理并显示消息
    // 这里只需要防止未捕获的 Promise 错误，不打开详情对话框
    const status = error?.response?.status || error?.status || error?.statusCode
    if (status === 404) {
      // 404 错误已经在 loadFactorInfo 中显示了警告消息
      // 不打开详情对话框
      return
    }
    // 其他错误也已经在 loadFactorInfo 中处理，这里不需要额外操作
  }
}

const handleCreateFactor = () => {
  editingFactor.value = null
  factorEditVisible.value = true
}

const handleEditFactor = async (factorName: string) => {
  await loadFactorInfo(factorName)
  if (selectedFactor.value) {
    editingFactor.value = { ...selectedFactor.value }
    factorEditVisible.value = true
  }
}

const handleUpdateFactor = async (factorName: string, factor: Partial<Factor>) => {
  await updateFactor(factorName, factor)
  await loadFactors()
}

const handleSaveFactor = async (factor: Partial<Factor>) => {
  if (factor.id || factor.name) {
    // 更新
    await updateFactor(factor.name || factor.id || '', factor)
  } else {
    // 创建
    await createFactor(factor)
  }
  factorEditVisible.value = false
  editingFactor.value = null
  await loadFactors()
}

// 因子构造与标准化
const handleSelectFactor = async (factorName: string) => {
  await loadFactorInfo(factorName)
}

const handleConstructFactor = async (config: any) => {
  await constructFactor(config)
}

const handleStandardizeFactor = async (factorName: string, config: any) => {
  await standardizeFactor(factorName, config)
}

const handleComputeFactor = async (params: any) => {
  await computeFactor(params)
}

// 模型训练与评估
const handleTrainModel = async (config: any) => {
  await trainModel(config)
  await loadModels()
}

const handleEvaluateModel = async (modelId: string, params?: any) => {
  await evaluateModel(modelId, params)
}

const handleCheckTrainingStatus = async (modelId: string) => {
  await getTrainingStatus(modelId)
}

const handleLoadModels = async (params?: any) => {
  await loadModels(params)
}

// 因子回测
const backtestResult = ref<FactorBacktestResult | null>(null)
const handleRunBacktest = async (params: any) => {
  const result = await runBacktest(params)
  backtestResult.value = result
}

const handleGetPerformance = async (factorName: string, params?: any) => {
  await getPerformanceAnalysis(factorName, params)
}

// 标签页数据加载状态缓存
const tabDataLoaded = ref<Set<string>>(new Set())

// 处理标签页切换
const handleTabChange = (tabName: string) => {
  // 根据标签页切换加载相应数据（只在首次切换时加载）
  if (tabName === 'library' && !tabDataLoaded.value.has('library')) {
    Promise.all([
      loadClassifications(),
      loadFactors()
    ]).then(() => {
      tabDataLoaded.value.add('library')
    }).catch(() => {
      // 错误已在各自的方法中处理
    })
  } else if (tabName === 'training' && !tabDataLoaded.value.has('training')) {
    loadModels().then(() => {
      tabDataLoaded.value.add('training')
    }).catch(() => {
      // 错误已在各自的方法中处理
    })
  }
}

// 生命周期
onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  // 初始化加载第一个标签页的数据
  try {
    await Promise.allSettled([
      loadClassifications(),
      loadFactors()
    ])
    tabDataLoaded.value.add('library')
  } catch (error) {
    // 错误已在各自的方法中处理
    console.error('[FactorModel.vue] Error loading initial data:', error)
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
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
