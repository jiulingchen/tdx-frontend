<template>
  <div class="market-page streaming-service-page">
    <PageHeader
      :title="$t('modules.streaming.title')"
      :subtitle="$t('modules.streaming.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <el-row :gutter="20">
        <el-col :span="24" :md="6">
          <StreamingControls
            :loading="loading"
            :auto-refresh="autoRefresh"
            :refresh-interval="refreshInterval"
            :time-window="timeWindow"
            :window-options="windowOptions"
            :pipeline-options="pipelineOptions"
            :selected-pipeline="selectedPipeline"
            @toggle-auto="toggleAutoRefresh"
            @update:refreshInterval="updateRefreshInterval"
            @update:timeWindow="updateWindow"
            @update:pipeline="handlePipelineChange"
            @refresh="refresh"
          />
        </el-col>
        <el-col :span="24" :md="18">
          <StreamingSummary
            :summary="summary"
            :last-updated="lastUpdated"
            :error="error"
          />

          <el-row :gutter="20" class="top-row">
            <el-col :span="24" :md="14">
              <StreamingPipelineBoard
                :pipelines="pipelines"
                :loading="loading"
                :selected-pipeline="selectedPipeline"
                @select="handlePipelineSelect"
              />
            </el-col>
            <el-col :span="24" :md="10">
              <StreamingThroughputChart
                :metrics="throughputSeries"
                :loading="loading"
              />
            </el-col>
          </el-row>

          <StreamingTopicTable
            :topics="filteredTopics"
            :loading="loading"
          />

          <StreamingAlertTimeline
            :alerts="activeAlerts"
            :loading="loading"
          />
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
import StreamingControls from '@/components/System/Streaming/StreamingControls.vue'
import StreamingSummary from '@/components/System/Streaming/StreamingSummary.vue'
import StreamingPipelineBoard from '@/components/System/Streaming/StreamingPipelineBoard.vue'
import StreamingTopicTable from '@/components/System/Streaming/StreamingTopicTable.vue'
import StreamingThroughputChart from '@/components/System/Streaming/StreamingThroughputChart.vue'
import StreamingAlertTimeline from '@/components/System/Streaming/StreamingAlertTimeline.vue'
import { useStreamingService } from '@/modules/streaming/composables/useStreamingService'
import '@/assets/styles/components/Common/StreamingDataService.css'

const router = useRouter()
const { t } = useI18n()

const headerTags = computed(() => [
  { type: 'primary' as const, text: '流数据接入' },
  { type: 'success' as const, text: '窗口计算' },
  { type: 'warning' as const, text: '状态一致性' },
])

const {
  loading,
  error,
  summary,
  pipelines,
  throughputSeries,
  lastUpdated,
  timeWindow,
  windowOptions,
  pipelineOptions,
  selectedPipeline,
  autoRefresh,
  refreshInterval,
  filteredTopics,
  activeAlerts,
  refresh,
  toggleAutoRefresh,
  updateRefreshInterval,
  updateWindow,
  updatePipeline,
} = useStreamingService()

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

function handlePipelineChange(value: string) {
  updatePipeline(value || 'all')
}

function handlePipelineSelect(pipelineId: string) {
  if (selectedPipeline.value === pipelineId) {
    updatePipeline('all')
  } else {
    updatePipeline(pipelineId)
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.top-row {
  margin-bottom: 20px;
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
