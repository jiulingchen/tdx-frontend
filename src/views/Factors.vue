<template>
  <div class="factors-page">
    <el-row :gutter="24">
      <el-col :span="6">
        <el-card class="factor-card" shadow="hover">
          <template #header>
            <div class="toolbar">
              <el-input v-model="keyword" placeholder="搜索因子..." clearable class="search-input" />
            </div>
          </template>
          <el-scrollbar height="560px">
            <el-menu :default-active="activeFactor" class="factor-menu" @select="onSelectFactor">
              <template v-for="(group, idx) in filteredGroups" :key="idx">
                <el-sub-menu :index="`g-${idx}`">
                  <template #title>{{ group.name || '未分组' }}</template>
                  <el-menu-item v-for="f in group.factors" :key="f" :index="f">{{ f }}</el-menu-item>
                </el-sub-menu>
              </template>
            </el-menu>
          </el-scrollbar>
        </el-card>
      </el-col>
      <el-col :span="18">
        <el-card class="detail-card" shadow="hover">
          <template #header>
            <div class="toolbar">
              <div class="title">{{ activeFactor || '请选择因子' }}</div>
              <div class="actions">
                <el-date-picker v-model="btRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" class="mr8 date-picker" />
                <el-input v-model="btSymbol" placeholder="标的，如 000001" style="width: 160px;" class="mr8 symbol-input" />
                <el-button type="primary" :disabled="!activeFactor" :loading="btLoading" @click="runPreview" class="preview-btn">预览回测</el-button>
              </div>
            </div>
          </template>

          <div v-if="activeFactor">
            <el-alert v-if="profile?.description" :title="profile.description" type="info" show-icon class="mb12" />

            <div class="section">
              <h4>计算参数</h4>
              <DynamicParamsForm v-if="paramSchema" :schema="paramSchema" @change="onParamsChange" />
              <div v-else class="placeholder">无参数或加载中...</div>
            </div>

            <div class="section">
              <h4>回测片段预览</h4>
              <div ref="equityRef" class="chart"></div>
            </div>

            <div class="section">
              <h4>性能指标</h4>
              <el-descriptions :column="3" border class="metrics-descriptions">
                <el-descriptions-item label="年化收益">{{ metrics.annReturn }}%</el-descriptions-item>
                <el-descriptions-item label="最大回撤">{{ metrics.maxDD }}%</el-descriptions-item>
                <el-descriptions-item label="夏普比率">{{ metrics.sharpe }}</el-descriptions-item>
                <el-descriptions-item label="IC(均值)">{{ metrics.ic }}</el-descriptions-item>
                <el-descriptions-item label="IR">{{ metrics.ir }}</el-descriptions-item>
                <el-descriptions-item label="胜率">{{ metrics.winRate }}%</el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
          <div v-else class="empty">从左侧选择因子查看详情</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { useFactors } from './Factors.ts'
import '@/assets/styles/views/Factors.css'
import DynamicParamsForm from '../components/DynamicParamsForm.vue'

// 使用组合式函数
const {
  keyword,
  activeFactor,
  filteredGroups,
  profile,
  paramSchema,
  paramsState,
  btRange,
  btSymbol,
  btLoading,
  equityRef,
  metrics,
  onSelectFactor,
  runPreview,
  onParamsChange
} = useFactors()
</script>

<style scoped>
.factors-page {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4edf9 100%);
  min-height: 100vh;
}

.factor-card,
.detail-card {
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

.factor-card::before,
.detail-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.detail-card::before {
  background: linear-gradient(90deg, #67c23a, #67c23a);
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.title {
  font-weight: 800;
  font-size: 20px;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.search-input,
.date-picker,
.symbol-input {
  border-radius: 12px;
}

.preview-btn {
  border-radius: 12px;
  padding: 12px 24px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.preview-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.mr8 {
  margin-right: 8px;
}

.mb12 {
  margin-bottom: 12px;
}

.section {
  margin-top: 24px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.section h4 {
  margin: 0 0 20px 0;
  color: #2c3e50;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.5px;
  position: relative;
  padding-bottom: 12px;
}

.section h4::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 30px;
  height: 3px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 2px;
}

.factor-menu {
  border-right: none;
}

.chart {
  width: 100%;
  height: 300px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.empty {
  color: #909399;
  padding: 40px 0;
  text-align: center;
  font-size: 18px;
  font-weight: 600;
}

.placeholder {
  color: #909399;
  text-align: center;
  padding: 24px;
  font-size: 16px;
}

.metrics-descriptions {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.metrics-descriptions :deep(.el-descriptions__header) {
  margin-bottom: 16px;
}

.metrics-descriptions :deep(.el-descriptions__title) {
  font-weight: 800;
  color: #2c3e50;
  font-size: 18px;
}

.metrics-descriptions :deep(.el-descriptions__body) {
  background: rgba(255, 255, 255, 0.92);
  border-radius: 12px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .factors-page {
    padding: 20px;
  }
  
  .toolbar {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .actions {
    margin-left: 0;
    width: 100%;
  }
  
  .section {
    padding: 20px;
  }
  
  .section h4 {
    font-size: 17px;
  }
}

@media (max-width: 768px) {
  .factors-page {
    padding: 16px;
  }
  
  .el-row {
    flex-direction: column;
  }
  
  .el-col {
    width: 100%;
    margin-bottom: 20px;
  }
  
  .factor-card,
  .detail-card {
    margin-bottom: 0;
  }
  
  .toolbar {
    gap: 12px;
  }
  
  .title {
    font-size: 18px;
  }
  
  .actions {
    gap: 12px;
  }
  
  .section {
    padding: 16px;
    margin-top: 20px;
  }
  
  .section h4 {
    font-size: 16px;
  }
  
  .chart {
    height: 250px;
  }
  
  .metrics-descriptions :deep(.el-descriptions__table) {
    display: block;
  }
  
  .metrics-descriptions :deep(.el-descriptions__body) {
    padding: 12px;
  }
}

@media (max-width: 480px) {
  .factors-page {
    padding: 12px;
  }
  
  .toolbar {
    gap: 10px;
  }
  
  .title {
    font-size: 17px;
  }
  
  .actions {
    gap: 10px;
    flex-direction: column;
  }
  
  .date-picker,
  .symbol-input {
    width: 100% !important;
  }
  
  .preview-btn {
    width: 100%;
  }
  
  .section {
    padding: 12px;
    margin-top: 16px;
  }
  
  .section h4 {
    font-size: 15px;
  }
  
  .chart {
    height: 200px;
  }
  
  .empty {
    font-size: 16px;
    padding: 30px 0;
  }
  
  .placeholder {
    font-size: 14px;
    padding: 20px;
  }
}
</style>