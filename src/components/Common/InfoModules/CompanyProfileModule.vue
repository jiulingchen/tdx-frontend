<template>
  <el-card class="company-profile-module-card" :class="cardClass" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><OfficeBuilding /></el-icon>
          <span class="header-title">{{ title }}</span>
        </div>
        <div class="header-controls">
          <el-tag size="small" v-if="symbol">{{ symbol }} · {{ market }}</el-tag>
          <el-button 
            size="small" 
            type="primary" 
            @click="handleRefresh" 
            :loading="loading"
            v-if="showRefreshButton"
            style="margin-left: 8px;"
          >
            刷新
          </el-button>
        </div>
      </div>
    </template>

    <div class="module-content">
      <div v-if="!symbol" class="center">
        <el-empty :description="emptyDescription" />
      </div>

      <div v-else>
        <div v-if="loading" class="center">
          <el-skeleton :rows="6" animated />
        </div>
        
        <div v-else-if="error" class="center">
          <el-alert :title="error" type="error" show-icon />
        </div>

        <div v-else>
          <slot :basicInfo="basicInfo" :businessInfo="businessInfo" :ipoInfo="ipoInfo"></slot>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { OfficeBuilding } from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  title?: string
  symbol?: string
  market?: 'SH' | 'SZ'
  loading?: boolean
  error?: string
  showRefreshButton?: boolean
  cardClass?: string
  emptyDescription?: string
  basicInfo?: any
  businessInfo?: any
  ipoInfo?: any
}>(), {
  title: '公司概况',
  symbol: '',
  market: 'SH',
  loading: false,
  error: '',
  showRefreshButton: true,
  cardClass: '',
  emptyDescription: '请选择股票代码',
  basicInfo: () => ({}),
  businessInfo: () => ({}),
  ipoInfo: () => ({})
})

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

// 事件处理函数
const handleRefresh = () => {
  emit('refresh')
}
</script>

<style scoped>
.company-profile-module-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 18px;
  color: #409eff;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.module-content {
  padding: 20px;
}

.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
</style>