<template>
  <div class="market-page multi-factor-optimizer-page">
    <PageHeader
      :title="$t('modules.multi_factor_optimizer.title')"
      :subtitle="$t('modules.multi_factor_optimizer.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 优化任务列表 -->
      <el-card shadow="never" class="optimization-task-card">
        <OptimizationTaskList
          :tasks="paginatedTasks"
          :loading="loading"
          :keyword="keyword"
          :status-filter="statusFilter"
          :method-filter="methodFilter"
          :page="page"
          :page-size="pageSize"
          :total="filteredTasks.length"
          @update:keyword="keyword = $event"
          @update:statusFilter="statusFilter = $event; handleStatusChange()"
          @update:methodFilter="methodFilter = $event; handleMethodChange()"
          @search="handleSearch"
          @refresh="handleRefresh"
          @create="handleCreate"
          @view="handleView"
          @delete="handleDelete"
          @cancel="handleCancel"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>

    <!-- 优化配置对话框 -->
    <OptimizationConfigDialog
      :visible="configDialogVisible"
      :task="editingTask"
      :factors="factors"
      @close="configDialogVisible = false"
      @submit="handleStartOptimization"
    />

    <!-- 优化结果抽屉 -->
    <OptimizationResultDrawer
      :visible="resultDrawerVisible"
      :task="selectedTask"
      :result="optimizationResult"
      @close="resultDrawerVisible = false"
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
import { CaretTop } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import OptimizationTaskList from '@/components/Factor/OptimizationTaskList.vue'
import OptimizationConfigDialog from '@/components/Factor/OptimizationConfigDialog.vue'
import OptimizationResultDrawer from '@/components/Factor/OptimizationResultDrawer.vue'
import { useMultiFactorOptimizer, type OptimizationConfig, type OptimizationTask } from '@/modules/factor/composables/useMultiFactorOptimizer'
import '@/assets/styles/components/Common/MultiFactorOptimizerDataService.css'

const router = useRouter()
useI18n() // 初始化国际化功能，模板中使用$t()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '全局优化' },
  { type: 'success' as const, text: '权重优化' },
  { type: 'warning' as const, text: '参数优化' }
])

// 使用多因子模型优化组合式函数
const {
  loading,
  factors,
  selectedTask,
  optimizationResult,
  keyword,
  statusFilter,
  methodFilter,
  page,
  pageSize,
  filteredTasks,
  paginatedTasks,
  loadFactors,
  loadTasks,
  createOptimizationTask,
  getTaskDetail,
  getOptimizationResult,
  cancelTask,
  deleteTask,
  handlePageChange,
  handleSizeChange,
  handleSearch,
  handleStatusChange,
  handleMethodChange
} = useMultiFactorOptimizer()

// 配置对话框
const configDialogVisible = ref(false)
const editingTask = ref<OptimizationTask | null>(null)

// 结果抽屉
const resultDrawerVisible = ref(false)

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
    loadTasks()
  ])
}

function handleCreate() {
  editingTask.value = null
  configDialogVisible.value = true
}

async function handleView(task: OptimizationTask) {
  try {
    await getTaskDetail(task.id)
    // 如果任务已完成，尝试加载优化结果
    if (task.status === 'completed') {
      try {
        await getOptimizationResult(task.id)
      } catch (error) {
        // 如果结果不存在，忽略错误

      }
    }
    resultDrawerVisible.value = true
  } catch (error: any) {
    // 错误已在 getTaskDetail 中处理
    console.error('查看任务详情失败:', error)
  }
}

async function handleCancel(task: OptimizationTask) {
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

async function handleDelete(task: OptimizationTask) {
  try {
    await ElMessageBox.confirm(
      `确定要删除任务 "${task.name}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteTask(task.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在 deleteTask 中处理
      console.error('删除任务失败:', error)
    }
  }
}

async function handleStartOptimization(config: OptimizationConfig) {
  try {
    await createOptimizationTask(config)
    configDialogVisible.value = false
    editingTask.value = null
    ElMessage.success('优化任务已启动')
  } catch (error: any) {
    // 错误已在 createOptimizationTask 中处理
    console.error('启动优化任务失败:', error)
  }
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadFactors(),
    loadTasks()
  ])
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
