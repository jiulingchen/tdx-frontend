<template>
  <div class="cb-market-overview-container">
    <div v-if="loading" class="loading-wrapper">
      <el-icon class="loading-icon is-rotating"><Loading /></el-icon>
      <p class="loading-text">正在加载可转债市场概览...</p>
    </div>
    
    <div v-else-if="error" class="error-wrapper">
      <el-alert 
        :title="error" 
        type="error" 
        show-icon 
        :closable="false"
      >
        <template #default>
          <el-button type="primary" size="small" @click="handleRefresh">
            重试
          </el-button>
        </template>
      </el-alert>
    </div>
    
    <CbMarketOverviewSection 
      v-else
      :overview="overviewData"
      @refresh="handleRefresh"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import CbMarketOverviewSection from './CbMarketOverviewSection.vue'

// 使用动态导入获取 composable，避免直接依赖
const useCbMarketOverviewResult = ref<any>(null)

// 初始化 composable（通过动态导入，避免直接依赖）
onMounted(async () => {
  const cbMarketOverviewModule = await import('@/modules/cb/useCbMarketOverview').catch(() => null)
  if (cbMarketOverviewModule?.useCbMarketOverview) {
    useCbMarketOverviewResult.value = cbMarketOverviewModule.useCbMarketOverview()
  }
})

// 使用组合式函数（使用可选链，避免未初始化时出错）
const { 
  loading, 
  error, 
  overview, 
  fetchOverview, 
  refresh 
} = useCbMarketOverviewResult.value || {
  loading: ref(false),
  error: ref(null),
  overview: ref(null),
  fetchOverview: async () => {},
  refresh: async () => {}
}

// 计算属性
const overviewData = computed(() => overview.value || {
  totalCount: 0,
  avgConversionPremium: 0,
  avgBondYield: 0,
  shCount: 0,
  szCount: 0,
  topGainers: [],
  topLosers: []
})

// 方法
const handleRefresh = () => {
  refresh()
}

// 生命周期
onMounted(() => {
  fetchOverview()
})
</script>

<style scoped>
.cb-market-overview-container {
  width: 100%;
}

.loading-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  min-height: 400px;
}

.loading-icon {
  font-size: 48px;
  color: #67c23a;
  margin-bottom: 20px;
}

.loading-icon.is-rotating {
  animation: rotating 2s linear infinite;
}

@keyframes rotating {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 16px;
  color: #606266;
  margin: 0;
}

.error-wrapper {
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.error-wrapper :deep(.el-alert) {
  max-width: 600px;
}
</style>