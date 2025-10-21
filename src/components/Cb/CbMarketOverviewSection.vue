<template>
  <MarketOverview 
    title="可转债市场概览" 
    theme="cb"
    @refresh="handleRefresh"
  >
    <div class="overview-grid">
      <MarketOverviewItem
        title="可转债总数"
        :value="props.overview?.totalCount || 0"
        :trend="props.overview?.totalChange"
      />
      <MarketOverviewItem
        title="平均转股溢价率"
        :value="(props.overview?.avgConversionPremium ? props.overview?.avgConversionPremium.toFixed(2) + '%' : '0.00%')"
        :trend="props.overview?.premiumChange"
      />
      <MarketOverviewItem
        title="平均债券收益率"
        :value="(props.overview?.avgBondYield ? props.overview?.avgBondYield.toFixed(2) + '%' : '0.00%')"
        :trend="props.overview?.yieldChange"
      />
      <MarketOverviewItem
        title="市场分布"
        :value="`${props.overview?.shCount || 0} / ${props.overview?.szCount || 0}`"
        description="沪市 / 深市"
      />
    </div>
    
    <div class="top-lists">
      <el-row :gutter="24">
        <el-col :span="12">
          <el-card class="top-card" shadow="never">
            <template #header>
              <div class="top-card-header">
                <el-icon class="top-icon" color="#f56c6c"><TrendCharts /></el-icon>
                <span class="top-card-title">涨幅前五</span>
              </div>
            </template>
            <el-table 
              :data="props.overview?.topGainers || []" 
              size="small" 
              :show-header="false"
              class="top-table"
            >
              <el-table-column prop="symbol" label="代码" width="80" />
              <el-table-column prop="name" label="名称" min-width="100" />
              <el-table-column prop="changePercent" label="涨跌幅" width="80" align="right">
                <template #default="scope">
                  <span class="up">{{ scope.row.changePercent ? '+' + scope.row.changePercent.toFixed(2) + '%' : '0.00%' }}</span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
        
        <el-col :span="12">
          <el-card class="top-card" shadow="never">
            <template #header>
              <div class="top-card-header">
                <el-icon class="top-icon" color="#409eff"><TrendCharts /></el-icon>
                <span class="top-card-title">跌幅前五</span>
              </div>
            </template>
            <el-table 
              :data="props.overview?.topLosers || []" 
              size="small" 
              :show-header="false"
              class="top-table"
            >
              <el-table-column prop="symbol" label="代码" width="80" />
              <el-table-column prop="name" label="名称" min-width="100" />
              <el-table-column prop="changePercent" label="涨跌幅" width="80" align="right">
                <template #default="scope">
                  <span class="down">{{ scope.row.changePercent ? scope.row.changePercent.toFixed(2) + '%' : '0.00%' }}</span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </MarketOverview>
</template>

<script setup lang="ts">
import { MarketOverview, MarketOverviewItem } from '@/components/Common/MarketOverview'
import { TrendCharts } from '@element-plus/icons-vue'

// 定义可转债市场概览数据接口
interface CbMarketOverview {
  totalCount: number
  avgConversionPremium: number
  avgBondYield: number
  shCount?: number
  szCount?: number
  shPercentage?: number
  totalChange?: number
  premiumChange?: number
  yieldChange?: number
  topGainers: Array<{
    symbol: string
    name: string
    changePercent: number
  }>
  topLosers: Array<{
    symbol: string
    name: string
    changePercent: number
  }>
}

// 使用更具体的类型替代 any
const props = defineProps<{
  overview?: CbMarketOverview
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const handleRefresh = () => {
  emit('refresh')
}
</script>

<style scoped>
.top-lists {
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid rgba(228, 231, 237, 0.7);
}

.top-card {
  border-radius: 18px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(228, 231, 237, 0.8);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%);
  backdrop-filter: blur(10px);
}

.top-card:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08);
  transform: translateY(-4px);
}

.top-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 700;
  color: #1e293b;
  font-size: 18px;
  padding: 16px 20px;
}

.top-icon {
  font-size: 22px;
}

.top-card-title {
  background: linear-gradient(90deg, #1e293b, #475569);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

:deep(.top-table .el-table__row) {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

:deep(.top-table .el-table__row:hover) {
  background-color: #f1f5f9;
}

.up {
  color: #ef4444;
  font-weight: 700;
  font-size: 15px;
}

.down {
  color: #3b82f6;
  font-weight: 700;
  font-size: 15px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .top-lists {
    margin-top: 32px;
    padding-top: 24px;
  }
  
  :deep(.el-row) {
    flex-direction: column;
    gap: 24px;
  }
  
  :deep(.el-col) {
    width: 100%;
    max-width: 100%;
  }
  
  .top-card-header {
    font-size: 16px;
    padding: 14px 16px;
  }
}
</style>