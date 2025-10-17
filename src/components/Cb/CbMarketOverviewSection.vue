<template>
  <el-card class="market-overview-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><DataAnalysis /></el-icon>
          <span class="header-title">市场概览</span>
        </div>
        <div class="header-right">
          <el-button type="primary" size="small" @click="handleRefresh">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </template>
    
    <div class="overview-content">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="overview-item">
            <div class="item-label">可转债总数</div>
            <div class="item-value">{{ props.overview?.totalCount || 0 }}</div>
            <div class="item-trend">
              <el-icon v-if="props.overview?.totalChange && props.overview?.totalChange > 0" color="#f56c6c">
                <Top />
              </el-icon>
              <el-icon v-else-if="props.overview?.totalChange && props.overview?.totalChange < 0" color="#409eff">
                <Bottom />
              </el-icon>
              <span v-if="props.overview?.totalChange" :class="props.overview?.totalChange > 0 ? 'up' : 'down'">
                {{ Math.abs(props.overview?.totalChange) }}%
              </span>
            </div>
          </div>
        </el-col>
        
        <el-col :span="6">
          <div class="overview-item">
            <div class="item-label">平均转股溢价率</div>
            <div class="item-value">{{ props.overview?.avgConversionPremium ? props.overview?.avgConversionPremium.toFixed(2) + '%' : '0.00%' }}</div>
            <div class="item-trend">
              <el-icon v-if="props.overview?.premiumChange && props.overview?.premiumChange > 0" color="#f56c6c">
                <Top />
              </el-icon>
              <el-icon v-else-if="props.overview?.premiumChange && props.overview?.premiumChange < 0" color="#409eff">
                <Bottom />
              </el-icon>
              <span v-if="props.overview?.premiumChange" :class="props.overview?.premiumChange > 0 ? 'up' : 'down'">
                {{ Math.abs(props.overview?.premiumChange) }}%
              </span>
            </div>
          </div>
        </el-col>
        
        <el-col :span="6">
          <div class="overview-item">
            <div class="item-label">平均债券收益率</div>
            <div class="item-value">{{ props.overview?.avgBondYield ? props.overview?.avgBondYield.toFixed(2) + '%' : '0.00%' }}</div>
            <div class="item-trend">
              <el-icon v-if="props.overview?.yieldChange && props.overview?.yieldChange > 0" color="#409eff">
                <Top />
              </el-icon>
              <el-icon v-else-if="props.overview?.yieldChange && props.overview?.yieldChange < 0" color="#f56c6c">
                <Bottom />
              </el-icon>
              <span v-if="props.overview?.yieldChange" :class="props.overview?.yieldChange > 0 ? 'down' : 'up'">
                {{ Math.abs(props.overview?.yieldChange) }}%
              </span>
            </div>
          </div>
        </el-col>
        
        <el-col :span="6">
          <div class="overview-item">
            <div class="item-label">市场分布</div>
            <div class="item-value">
              <el-tag type="success" size="small">沪市 {{ props.overview?.shCount || 0 }}</el-tag>
              <el-tag type="warning" size="small">深市 {{ props.overview?.szCount || 0 }}</el-tag>
            </div>
            <div class="item-trend">
              <el-progress
                :percentage="props.overview?.shPercentage || 50"
                :stroke-width="8"
                :show-text="false"
                color="#409eff"
                style="width: 100%"
              />
            </div>
          </div>
        </el-col>
      </el-row>
      
      <div class="top-lists">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card class="top-card" shadow="never">
              <template #header>
                <div class="top-card-header">
                  <el-icon class="top-icon" color="#f56c6c"><TrendCharts /></el-icon>
                  <span>涨幅前五</span>
                </div>
              </template>
              <el-table :data="props.overview?.topGainers || []" size="small" :show-header="false">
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
                  <span>跌幅前五</span>
                </div>
              </template>
              <el-table :data="props.overview?.topLosers || []" size="small" :show-header="false">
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
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { 
  DataAnalysis, 
  Refresh, 
  Top, 
  Bottom, 
  TrendCharts 
} from '@element-plus/icons-vue'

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
.market-overview-card {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  position: relative;
  overflow: hidden;
}

.market-overview-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.market-overview-card:hover {
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8);
  margin-bottom: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 22px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.overview-content {
  padding: 20px 0;
}

.overview-item {
  text-align: center;
  padding: 20px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.overview-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.item-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.item-value {
  font-size: 20px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 8px;
  display: flex;
  justify-content: center;
  gap: 5px;
  flex-wrap: wrap;
}

.item-trend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.up {
  color: #f56c6c;
  font-weight: 500;
}

.down {
  color: #409eff;
  font-weight: 500;
}

.top-lists {
  margin-top: 30px;
}

.top-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.top-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #2c3e50;
}

.top-icon {
  font-size: 18px;
}

:deep(.el-table__row) {
  cursor: pointer;
}

:deep(.el-table__row:hover) {
  background-color: #f5f7fa;
}
</style>