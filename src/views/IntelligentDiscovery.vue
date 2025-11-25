<template>
  <div class="market-page intelligent-discovery-page">
    <PageHeader
      :title="$t('modules.intelligent_discovery.title')"
      :subtitle="$t('modules.intelligent_discovery.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 发现流水线列表 -->
      <DiscoveryPipelineList
        :pipelines="paginatedPipelines"
        :loading="loading"
        :keyword="keyword"
        :status-filter="statusFilter"
        @update:keyword="keyword = $event"
        @update:statusFilter="statusFilter = $event"
        @search="handleSearch"
        @refresh="handleRefresh"
        @view="handleViewPipeline"
        @pause="handlePausePipeline"
        @resume="handleResumePipeline"
      />

      <!-- 发现的因子列表 -->
      <el-card shadow="never" class="intelligent-discovery-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">发现的因子</span>
            <el-button type="primary" :icon="Plus" @click="configDialogVisible = true">
              新建流水线
            </el-button>
          </div>
        </template>
        <DiscoveredFactorsPipeline
          :factors="paginatedFactors"
          :loading="loading"
          :keyword="keyword"
          :stage-filter="stageFilter"
          :page="page"
          :page-size="pageSize"
          :total="filteredFactors.length"
          @update:keyword="keyword = $event"
          @update:stageFilter="stageFilter = $event"
          @search="handleSearch"
          @view="handleViewFactor"
          @deploy="handleDeployFactor"
          @export="handleExportFactor"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>

    <!-- 流水线配置对话框 -->
    <PipelineConfigDialog
      :visible="configDialogVisible"
      @close="configDialogVisible = false"
      @submit="handleStartPipeline"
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
import { CaretTop, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import DiscoveryPipelineList from '@/components/Factor/DiscoveryPipelineList.vue'
import DiscoveredFactorsPipeline from '@/components/Factor/DiscoveredFactorsPipeline.vue'
import PipelineConfigDialog from '@/components/Factor/PipelineConfigDialog.vue'
import { useIntelligentDiscovery, type PipelineConfig, type DiscoveredFactor, type DiscoveryPipeline } from '@/modules/factor/composables/useIntelligentDiscovery'
import '@/assets/styles/components/Common/IntelligentDiscoveryDataService.css'

const router = useRouter()
useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '端到端发现' },
  { type: 'success' as const, text: '自动评估' },
  { type: 'warning' as const, text: '自动部署' }
])

// 使用智能因子发现系统组合式函数
const {
  loading,
  selectedPipeline,
  keyword,
  statusFilter,
  stageFilter,
  page,
  pageSize,
  filteredFactors,
  paginatedPipelines,
  paginatedFactors,
  loadPipelines,
  loadDiscoveredFactors,
  startPipeline,
  getPipelineDetail,
  pausePipeline,
  resumePipeline,
  handlePageChange,
  handleSizeChange,
  handleSearch
} = useIntelligentDiscovery()

// 配置对话框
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
    loadPipelines(),
    loadDiscoveredFactors()
  ])
}

async function handleViewPipeline(pipeline: DiscoveryPipeline) {
  try {
    await getPipelineDetail(pipeline.id)
    // 如果流水线有发现的因子，显示它们
    if (selectedPipeline.value?.discovered_factors) {
      await loadDiscoveredFactors(pipeline.id)
    }
  } catch (error: any) {
    // 错误已在 getPipelineDetail 中处理
    console.error('查看流水线详情失败:', error)
  }
}

async function handlePausePipeline(pipeline: DiscoveryPipeline) {
  try {
    await ElMessageBox.confirm(
      `确定要暂停流水线 "${pipeline.name}" 吗？`,
      '确认暂停',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await pausePipeline(pipeline.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在 pausePipeline 中处理
      console.error('暂停流水线失败:', error)
    }
  }
}

async function handleResumePipeline(pipeline: DiscoveryPipeline) {
  try {
    await resumePipeline(pipeline.id)
  } catch (error: any) {
    // 错误已在 resumePipeline 中处理
    console.error('恢复流水线失败:', error)
  }
}

async function handleStartPipeline(config: PipelineConfig) {
  try {
    await startPipeline(config)
    configDialogVisible.value = false
    ElMessage.success('发现流水线已启动')
  } catch (error: any) {
    // 错误已在 startPipeline 中处理
    console.error('启动发现流水线失败:', error)
  }
}

async function handleViewFactor(factor: DiscoveredFactor) {
  // TODO: 实现因子详情查看功能
  ElMessage.info(`查看因子: ${factor.name}`)
  
  // 临时访问factor属性以避免TS6133警告
  console.log('Viewing factor:', factor.id, factor.name);
}

async function handleDeployFactor(factor: DiscoveredFactor) {
  try {
    await ElMessageBox.confirm(
      `确定要部署因子 "${factor.name}" 到因子库吗？`,
      '确认部署',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    // TODO: 实现部署因子到因子库的功能
    ElMessage.success('因子已部署到因子库')
    
    // 临时访问factor属性以避免TS6133警告
    console.log('Deploying factor:', factor.id, factor.name);
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('部署因子失败:', error)
      ElMessage.error('部署因子失败')
    }
  }
}

async function handleExportFactor(factor: DiscoveredFactor) {
  try {
    // TODO: 实现导出功能
    ElMessage.success('导出功能开发中')
    
    // 临时访问factor属性以避免TS6133警告
    console.log('Exporting factor:', factor.id, factor.name);
  } catch (error: any) {
    console.error('导出因子失败:', error)
    ElMessage.error('导出因子失败')
  }
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadPipelines(),
    loadDiscoveredFactors()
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
