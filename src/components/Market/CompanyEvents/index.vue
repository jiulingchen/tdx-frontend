<template>
  <div class="company-events">
    <div v-if="!symbol" class="center">
      <el-empty description="请选择股票代码" />
    </div>

    <div v-else>
      <div v-if="loading" class="center">
        <el-skeleton :rows="5" animated />
      </div>
      
      <div v-else-if="error" class="center">
        <el-alert :title="error" type="error" show-icon />
        <div v-if="error.includes('422')" class="api-notice">
          <el-alert 
            title="数据源状态" 
            type="info" 
            show-icon 
            :closable="false"
            style="margin-top: 16px;"
          >
            <template #default>
              <p>当前使用模拟数据展示公司大事功能。</p>
              <p>待后端API实现后，将自动切换到真实数据源。</p>
            </template>
          </el-alert>
        </div>
      </div>

      <div v-else-if="!data?.events || data.events.length === 0" class="center">
        <el-empty description="暂无公司大事数据" />
      </div>

      <div v-else>

        <!-- 统计信息 -->
        <div class="stats-section">
          <el-row :gutter="16">
            <el-col :span="8">
              <el-statistic title="总事件数" :value="stats.total" />
            </el-col>
            <el-col :span="8">
              <el-statistic title="重要事件" :value="stats.byImportance['高'] || 0" />
            </el-col>
            <el-col :span="8">
              <el-statistic title="公告数量" :value="stats.byType['公告'] || 0" />
            </el-col>
          </el-row>
        </div>

        <el-divider />

        <!-- 事件列表 -->
        <CompanyEventsList 
          :data="data.events"
          :loading="loading"
          :error="error || undefined"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { ElSkeleton, ElEmpty, ElAlert, ElRow, ElCol, ElStatistic, ElDivider } from 'element-plus'
import { useCompanyEvents } from '../../../modules/market/companyEvents'
import type { CompanyEventsProps } from '../../../modules/market/types/companyEventsTypes'
import CompanyEventsList from '@/components/Market/CompanyEvents/CompanyEventsList.vue'
import { performanceMonitor } from '../../../utils/performanceUtils'

// Props
const props = defineProps<CompanyEventsProps>()

// 使用公司大事数据
const { loading, error, data, stats, fetchData } = useCompanyEvents(props)




// 监听props变化，重新获取数据
watch(() => [props.symbol, props.market], () => {
  if (props.symbol && props.market) {
    fetchData()
  }
}, { immediate: true })

// 组件挂载时获取数据
onMounted(() => {
  performanceMonitor.startTimer('componentLoad')
  
  if (props.symbol && props.market) {
    fetchData()
  }
  
  const loadTime = performanceMonitor.endTimer('componentLoad')
  performanceMonitor.recordComponentLoad(loadTime)
})
</script>

<style scoped>
.company-events {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100%;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.stats-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 16px;
}

.api-notice {
  margin-top: 16px;
}

.api-notice code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 12px;
}

</style>
