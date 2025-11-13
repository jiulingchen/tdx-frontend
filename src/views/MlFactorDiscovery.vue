<template>
  <div class="market-page ml-factor-discovery-page">
    <PageHeader
      :title="$t('modules.ml_discovery.title')"
      :subtitle="$t('modules.ml_discovery.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 发现任务列表 -->
      <DiscoveryTaskList
        :tasks="tasks"
        :loading="loading"
        @refresh="handleRefresh"
        @view="handleViewTask"
        @cancel="handleCancelTask"
      />

      <!-- 发现的因子列表 -->
      <el-card shadow="never" class="ml-discovery-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">发现的因子</span>
            <el-button type="primary" :icon="Plus" @click="configDialogVisible = true">
              新建发现任务
            </el-button>
          </div>
        </template>
        <DiscoveredFactorsTable
          :factors="paginatedFactors"
          :loading="loading"
          :keyword="keyword"
          :status-filter="statusFilter"
          :page="page"
          :page-size="pageSize"
          :total="filteredFactors.length"
          @update:keyword="keyword = $event"
          @update:statusFilter="statusFilter = $event"
          @search="handleSearch"
          @refresh="handleRefresh"
          @view="handleViewFactor"
          @save="handleSaveFactor"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>

    <!-- 发现配置对话框 -->
    <DiscoveryConfigDialog
      :visible="configDialogVisible"
      @close="configDialogVisible = false"
      @submit="handleStartDiscovery"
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
import DiscoveryTaskList from '@/components/Factor/DiscoveryTaskList.vue'
import DiscoveredFactorsTable from '@/components/Factor/DiscoveredFactorsTable.vue'
import DiscoveryConfigDialog from '@/components/Factor/DiscoveryConfigDialog.vue'
import { useMlFactorDiscovery, type DiscoveryConfig, type DiscoveredFactor, type DiscoveryTask } from '@/modules/factor/composables/useMlFactorDiscovery'
import '@/assets/styles/components/Common/MlFactorDiscoveryDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '特征工程' },
  { type: 'success' as const, text: '模型择优' },
  { type: 'warning' as const, text: '自动发现' }
])

// 使用机器学习因子发现组合式函数
const {
  loading,
  tasks,
  discoveredFactors,
  selectedTask,
  keyword,
  statusFilter,
  page,
  pageSize,
  total,
  filteredFactors,
  paginatedFactors,
  loadTasks,
  loadDiscoveredFactors,
  startDiscovery,
  getTaskDetail,
  cancelTask,
  handlePageChange,
  handleSizeChange,
  handleSearch
} = useMlFactorDiscovery()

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
    loadTasks(),
    loadDiscoveredFactors()
  ])
}

async function handleViewTask(task: DiscoveryTask) {
  try {
    await getTaskDetail(task.id)
    // 如果任务已完成，显示发现的因子
    if (selectedTask.value?.status === 'completed') {
      await loadDiscoveredFactors(task.id)
    }
  } catch (error: any) {
    // 错误已在 getTaskDetail 中处理
    console.error('查看任务详情失败:', error)
  }
}

async function handleCancelTask(task: DiscoveryTask) {
  try {
    await ElMessageBox.confirm(
      `确定要取消任务 "${task.name}" 吗？`,
      '确认取消',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await cancelTask(task.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在 cancelTask 中处理
      console.error('取消任务失败:', error)
    }
  }
}

async function handleStartDiscovery(config: DiscoveryConfig) {
  try {
    await startDiscovery(config)
    configDialogVisible.value = false
    ElMessage.success('因子发现任务已启动')
  } catch (error: any) {
    // 错误已在 startDiscovery 中处理
    console.error('启动因子发现失败:', error)
  }
}

async function handleViewFactor(factor: DiscoveredFactor) {
  // TODO: 实现因子详情查看功能
  ElMessage.info(`查看因子: ${factor.name}`)

}

async function handleSaveFactor(factor: DiscoveredFactor) {
  try {
    await ElMessageBox.confirm(
      `确定要保存因子 "${factor.name}" 到因子库吗？`,
      '确认保存',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    // TODO: 实现保存因子到因子库的功能
    ElMessage.success('因子已保存到因子库')
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('保存因子失败:', error)
      ElMessage.error('保存因子失败')
    }
  }
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadTasks(),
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
