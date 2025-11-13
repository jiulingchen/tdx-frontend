<template>
  <div class="market-page factor-quality-page">
    <PageHeader
      :title="$t('modules.factor_quality.title')"
      :subtitle="$t('modules.factor_quality.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 因子质量评估列表 -->
      <el-card shadow="never" class="factor-quality-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">因子质量评估结果</span>
            <el-button type="primary" :icon="TrendCharts" @click="assessDialogVisible = true">
              新建评估
            </el-button>
          </div>
        </template>
        <FactorQualityList
          :results="paginatedResults"
          :loading="loading"
          :keyword="keyword"
          :page="page"
          :page-size="pageSize"
          :total="filteredResults.length"
          @update:keyword="keyword = $event"
          @search="handleSearch"
          @refresh="handleRefresh"
          @view="handleViewResult"
          @assess="handleAssessFactor"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>

    <!-- 质量评估详情抽屉 -->
    <FactorQualityDetail
      :result="selectedResult"
      :visible="detailVisible"
      @close="detailVisible = false"
      @assess="handleAssessFactor"
    />

    <!-- 质量评估配置对话框 -->
    <FactorQualityAssessDialog
      :visible="assessDialogVisible"
      :factors="factors"
      @close="assessDialogVisible = false"
      @submit="handleSubmitAssess"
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CaretTop, TrendCharts } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import FactorQualityList from '@/components/Factor/FactorQualityList.vue'
import FactorQualityDetail from '@/components/Factor/FactorQualityDetail.vue'
import FactorQualityAssessDialog from '@/components/Factor/FactorQualityAssessDialog.vue'
import { useFactorQuality, type FactorQualityAssessmentParams } from '@/modules/factor/composables/useFactorQuality'
import '@/assets/styles/components/Common/FactorQualityDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '稳定性检验' },
  { type: 'success' as const, text: '前瞻性检验' },
  { type: 'warning' as const, text: 'IC/IR分析' }
])

// 使用因子质量评估组合式函数
const {
  loading,
  qualityResults,
  selectedResult,
  factors,
  keyword,
  page,
  pageSize,
  total,
  filteredResults,
  paginatedResults,
  loadFactors,
  loadQualityResults,
  assessFactorQuality,
  getQualityDetail,
  handlePageChange,
  handleSizeChange,
  handleSearch
} = useFactorQuality()

// 详情抽屉
const detailVisible = ref(false)
const assessDialogVisible = ref(false)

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
    loadQualityResults()
  ])
}

async function handleViewResult(result: any) {
  try {
    await getQualityDetail(result.factor_name)
    detailVisible.value = true
  } catch (error: any) {
    // 错误已在 getQualityDetail 中处理
    console.error('查看质量评估详情失败:', error)
  }
}

function handleAssessFactor(factorName: string) {
  // 设置默认因子名称
  // 这里需要访问对话框的 formData，暂时先打开对话框
  assessDialogVisible.value = true
  detailVisible.value = false
}

async function handleSubmitAssess(params: FactorQualityAssessmentParams) {
  try {
    await assessFactorQuality(params)
    assessDialogVisible.value = false
    ElMessage.success('因子质量评估已启动')
  } catch (error: any) {
    // 错误已在 assessFactorQuality 中处理
    console.error('启动因子质量评估失败:', error)
  }
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadFactors(),
    loadQualityResults()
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

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
