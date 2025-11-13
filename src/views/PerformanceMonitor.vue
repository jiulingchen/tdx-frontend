<template>
  <div class="market-page performance-monitor-page">
    <PageHeader
      :title="$t('modules.performance.title')"
      :subtitle="$t('modules.performance.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 性能指标卡片 -->
      <PerformanceMetricsCard
        :metrics="metrics"
        :loading="loading"
      />

      <!-- 计算任务表格 -->
      <el-card shadow="never" class="performance-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">计算任务列表</span>
          </div>
        </template>
        <ComputeJobsTable
          :jobs="paginatedJobs"
          :loading="loading"
          :keyword="keyword"
          :status-filter="statusFilter"
          :page="page"
          :page-size="pageSize"
          :total="filteredJobs.length"
          @update:keyword="keyword = $event"
          @update:statusFilter="statusFilter = $event"
          @search="handleSearch"
          @refresh="handleRefresh"
          @view="handleViewJob"
          @cancel="handleCancelJob"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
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
import { ElMessageBox } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import PerformanceMetricsCard from '@/components/Factor/PerformanceMetricsCard.vue'
import ComputeJobsTable from '@/components/Factor/ComputeJobsTable.vue'
import { usePerformanceMonitor, type ComputeJob } from '@/modules/factor/composables/usePerformanceMonitor'
import '@/assets/styles/components/Common/PerformanceMonitorDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '计算任务' },
  { type: 'success' as const, text: 'GPU利用率' },
  { type: 'warning' as const, text: '队列延迟' }
])

// 使用性能监控组合式函数
const {
  loading,
  metrics,
  jobs,
  keyword,
  statusFilter,
  page,
  pageSize,
  total,
  filteredJobs,
  paginatedJobs,
  loadMetrics,
  loadJobs,
  getJobDetail,
  cancelJob,
  handlePageChange,
  handleSizeChange,
  handleSearch
} = usePerformanceMonitor()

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
    loadMetrics(),
    loadJobs()
  ])
}

async function handleViewJob(job: ComputeJob) {
  try {
    const detail = await getJobDetail(job.id)
    // 这里可以打开一个详情对话框或抽屉

    // TODO: 实现详情展示组件
  } catch (error: any) {
    // 错误已在 getJobDetail 中处理
    console.error('查看任务详情失败:', error)
  }
}

async function handleCancelJob(job: ComputeJob) {
  try {
    await ElMessageBox.confirm(
      `确定要取消任务 "${job.name}" 吗？`,
      '确认取消',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await cancelJob(job.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在 cancelJob 中处理
      console.error('取消任务失败:', error)
    }
  }
}

let refreshInterval: ReturnType<typeof setInterval> | null = null

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadMetrics(),
    loadJobs()
  ])
  
  // 设置自动刷新（每30秒）
  refreshInterval = setInterval(async () => {
    await Promise.all([
      loadMetrics(),
      loadJobs()
    ])
  }, 30000)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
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
}
</style>
