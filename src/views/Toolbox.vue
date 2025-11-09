<template>
  <div class="market-page toolbox-page">
    <PageHeader
      title="工具箱服务"
      subtitle="数据监控与金融计算工具集合"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 工具箱功能区域 -->
      <div class="toolbox-content">
        <!-- 错误提示 -->
        <el-alert
          v-if="toolboxError"
          :title="String(toolboxError)"
          type="error"
          show-icon
          closable
          @close="clearToolboxError"
          style="margin-bottom: 20px;"
        />
        <!-- 工具服务错误提示 -->
        <el-alert
          v-if="toolServiceError"
          :title="String(toolServiceError)"
          type="error"
          show-icon
          closable
          @close="clearToolServiceError"
          style="margin-bottom: 20px;"
        />
        <!-- 标签页 -->
        <el-tabs v-model="activeTab" class="toolbox-tabs" @tab-change="handleTabChange">
          <!-- 数据监控标签 -->
          <el-tab-pane label="数据监控" name="dashboard">
            <DashboardTab
              :integrity="integrity"
              :missing-rate="missingRate"
              :duplicate-rate="duplicateRate"
              :log-stats="logStats"
              :logs="logs"
              :data-quality="dataQuality"
              :error-trend="errorTrend"
              :system-metrics="systemMetrics"
              :system-metrics-detail="systemMetricsDetail"
              :market-status="marketStatus"
              :data-quality-detail="dataQualityDetail"
              :data-statistics-detail="dataStatisticsDetail"
              :trading-calendar-data="tradingCalendarData"
              :trading-calendar="tradingCalendar"
              :selected-year="selectedYear"
              :loading="loading"
              :error="toolboxError"
              @update:selected-year="handleYearUpdate"
              @year-change="handleYearChange"
              @refresh="handleRefresh"
              @data-quality-query="handleDataQualityQuery"
              @data-statistics-query="handleDataStatisticsQuery"
            />
          </el-tab-pane>

          <!-- 金融工具标签 -->
          <el-tab-pane label="金融工具" name="tools">
            <ToolsTab :tool-service="useToolServiceResult" />
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 回到顶部按钮 -->
      <transition name="fade">
        <div v-show="showBackTop" class="back-top" @click="scrollToTop">
          <el-icon class="back-top-icon"><CaretTop /></el-icon>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { CaretTop } from '@element-plus/icons-vue'
import { ElAlert } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import DashboardTab from '@/components/Toolbox/Dashboard/DashboardTab.vue'
import ToolsTab from '@/components/Toolbox/Tools/ToolsTab.vue'
import '@/assets/styles/components/Common/ToolboxDataService.css'

// 从统一入口导入，避免直接依赖内部实现
import {
  useToolbox,
  useToolService,
  createToolboxApiAdapter,
  createCalculatorsAdapter,
  RequestControllerService
} from '@/modules/toolbox'

// 创建依赖注入的实例
const toolboxApi = createToolboxApiAdapter()
const calculators = createCalculatorsAdapter()
const requestController = new RequestControllerService()

// 在 setup 的顶层同步调用 composables，传入依赖
const useToolboxResult = useToolbox({
  api: toolboxApi,
  requestController
})
const useToolServiceResult = useToolService({
  calculators
})

// 工具箱数据监控相关
const {
  integrity,
  missingRate,
  duplicateRate,
  logStats,
  logs,
  dataQuality,
  errorTrend,
  systemMetrics,
  systemMetricsDetail,
  marketStatus,
  dataQualityDetail,
  dataStatisticsDetail,
  tradingCalendar,
  tradingCalendarData,
  error: toolboxError,
  fetchTradingCalendar,
  fetchMarketStatus,
  fetchDataQualityDetail,
  fetchDataStatistics,
  refresh: refreshToolbox
} = useToolboxResult

// 工具服务计算相关
const {
  error: toolServiceError,
  initializeCalculations
} = useToolServiceResult

// 当前激活的标签页
const activeTab = ref('dashboard')

// 交易日历相关
const selectedYear = ref(String(new Date().getFullYear()))

// 加载状态
const loading = ref(false)

// 处理年份更新
const handleYearUpdate = (value: string) => {
  selectedYear.value = value
}

// 处理年份变化
const handleYearChange = (year: number) => {
  if (year && fetchTradingCalendar) {
    fetchTradingCalendar(year)
  }
}

// 处理刷新
const handleRefresh = async () => {
  loading.value = true
  try {
    if (fetchMarketStatus) {
      await fetchMarketStatus()
    }
  } finally {
    loading.value = false
  }
}

// 清除工具箱错误
const clearToolboxError = () => {
  if (toolboxError && typeof toolboxError === 'object' && 'value' in toolboxError) {
    toolboxError.value = null
  }
}

// 清除工具服务错误
const clearToolServiceError = () => {
  if (toolServiceError && typeof toolServiceError === 'object' && 'value' in toolServiceError) {
    toolServiceError.value = null
  }
}

// 处理数据质量查询
const handleDataQualityQuery = async (params: { symbol: string; market: string; category: string; limit: number }) => {
  loading.value = true
  // 清除之前的错误
  clearToolboxError()
  try {
    if (fetchDataQualityDetail) {
      await fetchDataQualityDetail(params)
    }
  } catch (err: any) {
    // 错误已在 composable 中处理，这里只需要确保 loading 状态正确
    console.error('数据质量查询失败:', err)
  } finally {
    loading.value = false
  }
}

// 处理数据统计查询
const handleDataStatisticsQuery = async (params: { symbol: string; market: string; category: string; limit: number }) => {
  loading.value = true
  // 清除之前的错误
  clearToolboxError()
  try {
    if (fetchDataStatistics) {
      await fetchDataStatistics(params)
    }
  } catch (err: any) {
    // 错误已在 composable 中处理，这里只需要确保 loading 状态正确
    console.error('数据统计查询失败:', err)
  } finally {
    loading.value = false
  }
}

// 回到顶部相关
const showBackTop = ref(false)

// 页面加载时初始化
onMounted(() => {
  try {
    // 刷新工具箱数据
    if (refreshToolbox) {
      refreshToolbox()
    }
    // 获取市场状态
    if (fetchMarketStatus) {
      fetchMarketStatus()
    }
    // 初始化计算
    if (initializeCalculations) {
      initializeCalculations()
    }
    // 添加滚动监听
    window.addEventListener('scroll', handleScroll)
  } catch (err) {
    console.error('Toolbox initialization error:', err)
  }
})

// 组件卸载时清理
onBeforeUnmount(() => {
  // 移除滚动监听
  window.removeEventListener('scroll', handleScroll)
  // 清理 composable 资源
  if (useToolboxResult && useToolboxResult.dispose) {
    useToolboxResult.dispose()
  }
})

// 监听标签页切换，当切换到数据监控时刷新数据
const handleTabChange = (tabName: string) => {
  if (tabName === 'dashboard') {
    try {
      if (refreshToolbox) {
    refreshToolbox()
  }
      if (fetchMarketStatus) {
        fetchMarketStatus()
      }
    } catch (err) {
      console.error('Tab change error:', err)
    }
  }
}


// 处理滚动事件
const handleScroll = () => {
  showBackTop.value = window.scrollY > 300
}

// 滚动到顶部
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 返回上一页
const goBack = () => {
  window.history.back()
}
</script>