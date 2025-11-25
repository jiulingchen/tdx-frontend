<template>
  <div class="market-page factor-selection-page">
    <PageHeader
      :title="$t('modules.factor_selection.title')"
      :subtitle="$t('modules.factor_selection.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 选择结果列表 -->
      <el-card shadow="never" class="factor-selection-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">选择结果</span>
            <el-button type="primary" :icon="Plus" @click="configDialogVisible = true">
              新建选择任务
            </el-button>
          </div>
        </template>
        <SelectionResultsTable
          :results="paginatedResults"
          :loading="loading"
          :keyword="keyword"
          :method-filter="methodFilter"
          :page="page"
          :page-size="pageSize"
          :total="filteredResults.length"
          @update:keyword="keyword = $event"
          @update:methodFilter="methodFilter = $event"
          @search="handleSearch"
          @refresh="handleRefresh"
          @view="handleViewResult"
          @export="handleExportResult"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>

    <!-- 选择结果详情抽屉 -->
    <SelectionResultDetail
      :result="selectedResult"
      :visible="detailVisible"
      @close="detailVisible = false"
      @export="handleExportResult"
    />

    <!-- 选择配置对话框 -->
    <SelectionConfigDialog
      :visible="configDialogVisible"
      :factors="factors"
      @close="configDialogVisible = false"
      @submit="handleStartSelection"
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
import { CaretTop, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import SelectionResultsTable from '@/components/Factor/SelectionResultsTable.vue'
import SelectionResultDetail from '@/components/Factor/SelectionResultDetail.vue'
import SelectionConfigDialog from '@/components/Factor/SelectionConfigDialog.vue'
import { useFactorSelection, type SelectionConfig, type SelectionResult } from '@/modules/factor/composables/useFactorSelection'
import '@/assets/styles/components/Common/FactorSelectionDataService.css'

const router = useRouter()
// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '多目标筛选' },
  { type: 'success' as const, text: '稳定性权衡' },
  { type: 'warning' as const, text: '收益优化' }
])

// 使用智能因子选择组合式函数
const {
  loading,
  factors,
  selectedResult,
  keyword,
  methodFilter,
  page,
  pageSize,
  filteredResults,
  paginatedResults,
  loadFactors,
  loadSelectionResults,
  selectFactors,
  getResultDetail,
  handlePageChange,
  handleSizeChange,
  handleSearch
} = useFactorSelection()

// 详情抽屉
const detailVisible = ref(false)
const configDialogVisible = ref(false)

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
    loadSelectionResults()
  ])
}

async function handleViewResult(result: SelectionResult) {
  try {
    await getResultDetail(result.id)
    detailVisible.value = true
  } catch (error: any) {
    // 错误已在 getResultDetail 中处理
    console.error('查看选择结果详情失败:', error)
  }
}

async function handleStartSelection(config: SelectionConfig) {
  try {
    await selectFactors(config)
    configDialogVisible.value = false
    ElMessage.success('因子选择任务已启动')
  } catch (error: any) {
    // 错误已在 selectFactors 中处理
    console.error('启动因子选择失败:', error)
  }
}

async function handleExportResult(result: SelectionResult) {
  try {
    // TODO: 实现导出功能
    ElMessage.success('导出功能开发中')
    // For now, we're just acknowledging the parameter to avoid the TS warning
    console.log('Exporting result:', result.id)
  } catch (error: any) {
    console.error('导出结果失败:', error)
    ElMessage.error('导出结果失败')
  }
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadFactors(),
    loadSelectionResults()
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
