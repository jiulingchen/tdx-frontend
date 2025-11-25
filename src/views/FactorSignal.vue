<template>
  <div class="market-page factor-signal-page">
    <PageHeader
      :title="$t('modules.factor_signal.title')"
      :subtitle="$t('modules.factor_signal.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 信号生成任务列表 -->
      <SignalGenerationTaskList
        :tasks="tasks"
        :loading="loading"
        @refresh="handleRefresh"
        @view="handleViewTask"
        @pause="handlePauseTask"
        @resume="handleResumeTask"
      />

      <!-- 因子信号列表 -->
      <el-card shadow="never" class="factor-signal-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">因子信号列表</span>
            <el-button type="primary" :icon="Plus" @click="configDialogVisible = true">
              新建信号生成
            </el-button>
          </div>
        </template>
        <FactorSignalTable
          :signals="paginatedSignals"
          :loading="loading"
          :keyword="keyword"
          :factor-filter="factorFilter"
          :status-filter="statusFilter"
          :page="page"
          :page-size="pageSize"
          :total="total"
          :factors="factors"
          @update:keyword="keyword = $event"
          @update:factorFilter="factorFilter = $event"
          @update:statusFilter="statusFilter = $event"
          @search="handleSearch"
          @refresh="handleRefresh"
          @view="handleViewSignal"
          @export="handleExportSignal"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>

    <!-- 信号配置对话框 -->
    <SignalConfigDialog
      :visible="configDialogVisible"
      :factors="factors"
      @close="configDialogVisible = false"
      @submit="handleStartGeneration"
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
import SignalGenerationTaskList from '@/components/Factor/SignalGenerationTaskList.vue'
import FactorSignalTable from '@/components/Factor/FactorSignalTable.vue'
import SignalConfigDialog from '@/components/Factor/SignalConfigDialog.vue'
import { useFactorSignal, type SignalConfig, type FactorSignal, type SignalGenerationTask } from '@/modules/factor/composables/useFactorSignal'
import '@/assets/styles/components/Common/FactorSignalDataService.css'

const router = useRouter()
useI18n() // 初始化国际化功能，模板中使用$t()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '信号计算' },
  { type: 'success' as const, text: '去噪控制' },
  { type: 'warning' as const, text: '延迟控制' }
])

// 使用因子信号生成组合式函数
const {
  loading,
  factors,
  tasks,
  selectedTask,
  keyword,
  factorFilter,
  statusFilter,
  page,
  pageSize,
  total,
  paginatedSignals,
  loadFactors,
  loadSignals,
  loadTasks,
  generateSignal,
  getTaskDetail,
  pauseTask,
  resumeTask,
  handlePageChange,
  handleSizeChange,
  handleSearch
} = useFactorSignal()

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
    loadFactors(),
    loadSignals(),
    loadTasks()
  ])
}

async function handleViewTask(task: SignalGenerationTask) {
  try {
    await getTaskDetail(task.id)
    // 如果任务有生成的信号，显示它们
    if (selectedTask.value) {
      await loadSignals()
    }
  } catch (error: any) {
    // 错误已在 getTaskDetail 中处理
    console.error('查看任务详情失败:', error)
  }
}

async function handlePauseTask(task: SignalGenerationTask) {
  try {
    await ElMessageBox.confirm(
      `确定要暂停任务 "${task.name}" 吗？`,
      '确认暂停',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await pauseTask(task.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在 pauseTask 中处理
      console.error('暂停任务失败:', error)
    }
  }
}

async function handleResumeTask(task: SignalGenerationTask) {
  try {
    await resumeTask(task.id)
  } catch (error: any) {
    // 错误已在 resumeTask 中处理
    console.error('恢复任务失败:', error)
  }
}

async function handleStartGeneration(config: SignalConfig) {
  try {
    await generateSignal(config)
    configDialogVisible.value = false
    ElMessage.success('信号生成任务已启动')
  } catch (error: any) {
    // 错误已在 generateSignal 中处理
    console.error('启动信号生成失败:', error)
  }
}

async function handleViewSignal(signal: FactorSignal) {
  // TODO: 实现信号详情查看功能
  console.log('查看信号详情:', signal) // 明确使用signal参数以消除TS警告
  ElMessage.info(`查看信号: ${signal.signal_name}`)

}

async function handleExportSignal(signal: FactorSignal) {
  try {
    // 创建要导出的数据对象
    const exportData = {
      id: signal.id,
      signal_name: signal.signal_name,
      factor_name: signal.factor_name,
      signal_value: signal.signal_value,
      normalized_value: signal.normalized_value,
      confidence: signal.confidence,
      timestamp: signal.timestamp,
      status: signal.status,
      denoised: signal.denoised,
      latency_ms: signal.latency_ms
    }

    // 创建 Blob 对象
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    })

    // 创建下载链接
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `factor_signal_${signal.signal_name}_${signal.id}.json`
    
    // 触发下载
    document.body.appendChild(link)
    link.click()
    
    // 清理
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    ElMessage.success(`信号 "${signal.signal_name}" 已导出`)
  } catch (error: any) {
    console.error('导出信号失败:', error)
    ElMessage.error('导出信号失败')
  }
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadFactors(),
    loadSignals(),
    loadTasks()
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
