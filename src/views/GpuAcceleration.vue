<template>
  <div class="market-page gpu-acceleration-page">
    <PageHeader
      :title="$t('modules.gpu_accelerator.title')"
      :subtitle="$t('modules.gpu_accelerator.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <el-col :span="24" :md="6">
          <GpuAccelerationControls
            :loading="loading"
            :auto-refresh="autoRefresh"
            :refresh-interval="refreshInterval"
            @toggle-auto="toggleAutoRefresh"
            @update:refreshInterval="updateRefreshInterval"
            @refresh="refresh"
          />
        </el-col>
        <el-col :span="24" :md="18">
          <GpuAccelerationSummary
            :summary="summary"
            :last-updated="lastUpdated"
            :error="error"
          />

          <GpuNodeList :nodes="nodes" :loading="loading" />

          <GpuTaskTable
            :tasks="tasks"
            :loading="loading"
            :task-stats="taskStats"
          />

          <el-row :gutter="20" class="bottom-row">
            <el-col :span="24" :md="12">
              <GpuSignalTimeline :events="signalEvents" :loading="loading" />
            </el-col>
            <el-col :span="24" :md="12">
              <GpuExecutionStats :stats="executionStatsData" :loading="loading" />
            </el-col>
          </el-row>
        </el-col>
      </el-row>
    </div>

    <transition name="fade">
      <div v-show="showBackTop" class="back-top" @click="scrollToTop">
        <el-icon class="back-top-icon"><CaretTop /></el-icon>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CaretTop } from '@element-plus/icons-vue'
import { PageHeader } from '@/components/Common/PageHeader'
import GpuAccelerationControls from '@/components/System/Gpu/GpuAccelerationControls.vue'
import GpuAccelerationSummary from '@/components/System/Gpu/GpuAccelerationSummary.vue'
import GpuNodeList from '@/components/System/Gpu/GpuNodeList.vue'
import GpuTaskTable from '@/components/System/Gpu/GpuTaskTable.vue'
import GpuSignalTimeline from '@/components/System/Gpu/GpuSignalTimeline.vue'
import GpuExecutionStats from '@/components/System/Gpu/GpuExecutionStats.vue'
import { useGpuAcceleration } from '@/modules/gpu/composables/useGpuAcceleration'
import '@/assets/styles/components/Common/GpuAccelerationDataService.css'

const router = useRouter()
const { t } = useI18n()

const headerTags = computed(() => [
  { type: 'primary' as const, text: t('common.gpu.cluster', '集群管理') },
  { type: 'success' as const, text: t('common.gpu.monitor', '实时监控') },
  { type: 'warning' as const, text: t('common.gpu.schedule', '任务调度') },
])

const {
  loading,
  error,
  nodes,
  tasks,
  summary,
  taskStats,
  lastUpdated,
  autoRefresh,
  refreshInterval,
  refresh,
  toggleAutoRefresh,
  updateRefreshInterval,
} = useGpuAcceleration()

const signalEvents = computed(() => {
  const events: Array<{ timestamp: string; node: string; message: string; severity: 'info' | 'warning' | 'danger'; value?: number }> = []
  nodes.value.forEach(node => {
    const timestamp = new Date().toISOString()
    if (node.cpu >= 85 || node.ram >= 85) {
      events.push({
        timestamp,
        node: node.host,
        message: `节点资源压力升高 · CPU ${node.cpu.toFixed(1)}% / RAM ${node.ram.toFixed(1)}%`,
        severity: node.cpu >= 90 || node.ram >= 90 ? 'danger' : 'warning',
        value: Math.max(node.cpu, node.ram),
      })
    }
    const hotGpu = node.gpus.find(g => g.util >= 90 || g.temp >= 85)
    if (hotGpu) {
      events.push({
        timestamp,
        node: `${node.host} · ${hotGpu.name}`,
        message: `GPU 利用率 ${hotGpu.util.toFixed(1)}%，温度 ${hotGpu.temp}°C`,
        severity: hotGpu.temp >= 90 ? 'danger' : 'warning',
        value: hotGpu.util,
      })
    }
    if (node.queueLen >= 10) {
      events.push({
        timestamp,
        node: node.host,
        message: `任务队列堆积：${node.queueLen} 个待执行任务`,
        severity: 'warning',
      })
    }
  })
  return events.slice(0, 12)
})

const executionStatsData = computed(() => {
  if (!nodes.value.length) {
    return []
  }
  return nodes.value.map(node => {
    const avgUtil = node.gpus.length
      ? node.gpus.reduce((sum, g) => sum + g.util, 0) / node.gpus.length
      : 0
    return {
      name: node.host,
      fillRate: Math.min(100, avgUtil + 20),
      latency: Math.round(80 + node.queueLen * 25),
      queue: node.queueLen,
      throughput: Math.max(0, Math.round(node.gpus.length * 55 - node.queueLen * 5)),
    }
  })
})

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

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.bottom-row {
  margin-top: 20px;
}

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
