<template>
  <el-card class="dividends-history-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span class="card-title">分红历史</span>
        <el-tag type="info" size="small">{{ dividendHistory.length }} 次分红</el-tag>
      </div>
    </template>
    
    <div class="dividends-table">
      <el-table 
        :data="dividendHistory" 
        stripe 
        border
        :max-height="400"
        empty-text="暂无分红记录"
      >
        <el-table-column prop="year" label="分红年度" width="100" align="center" />
        
        <el-table-column prop="dividendPlan" label="分红方案" min-width="200">
          <template #default="{ row }">
            <div class="plan-content">
              <div class="plan-main">{{ extractMainPlan(row.dividendPlan) }}</div>
              <div v-if="row.status" class="plan-status">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ row.status }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="roe" label="净资产收益率" width="120" align="center" />
        <el-table-column prop="eps" label="每股收益(元)" width="120" align="center" />
        <el-table-column prop="dividendPayoutRatio" label="股利支付率" width="100" align="center" />
        
        <el-table-column label="重要日期" width="200">
          <template #default="{ row }">
            <div class="dates-content">
              <div v-if="row.registrationDate" class="date-item">
                <span class="date-label">登记日:</span>
                <span class="date-value">{{ row.registrationDate }}</span>
              </div>
              <div v-if="row.exDividendDate" class="date-item">
                <span class="date-label">除权日:</span>
                <span class="date-value">{{ row.exDividendDate }}</span>
              </div>
              <div v-if="row.paymentDate" class="date-item">
                <span class="date-label">发放日:</span>
                <span class="date-value">{{ row.paymentDate }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="80" align="center">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              size="small" 
              @click="showDetails(row)"
              :disabled="!row.remarks"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 详情对话框 -->
    <el-dialog 
      v-model="detailsVisible" 
      title="分红详情" 
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedRecord" class="details-content">
        <div class="detail-section">
          <h4>分红方案</h4>
          <p class="detail-text">{{ selectedRecord.dividendPlan }}</p>
        </div>
        
        <div v-if="selectedRecord.remarks" class="detail-section">
          <h4>备注信息</h4>
          <p class="detail-text">{{ selectedRecord.remarks }}</p>
        </div>
        
        <div class="detail-section">
          <h4>财务指标</h4>
          <div class="metrics-grid">
            <div class="metric-item">
              <span class="metric-label">净资产收益率:</span>
              <span class="metric-value">{{ selectedRecord.roe }}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">每股收益:</span>
              <span class="metric-value">{{ selectedRecord.eps }} 元</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">股利支付率:</span>
              <span class="metric-value">{{ selectedRecord.dividendPayoutRatio }}</span>
            </div>
          </div>
        </div>
        
        <div class="detail-section">
          <h4>时间安排</h4>
          <div class="timeline">
            <div v-if="selectedRecord.announcementDate" class="timeline-item">
              <span class="timeline-label">实施公告日:</span>
              <span class="timeline-value">{{ selectedRecord.announcementDate }}</span>
            </div>
            <div v-if="selectedRecord.registrationDate" class="timeline-item">
              <span class="timeline-label">股权登记日:</span>
              <span class="timeline-value">{{ selectedRecord.registrationDate }}</span>
            </div>
            <div v-if="selectedRecord.exDividendDate" class="timeline-item">
              <span class="timeline-label">除权除息日:</span>
              <span class="timeline-value">{{ selectedRecord.exDividendDate }}</span>
            </div>
            <div v-if="selectedRecord.paymentDate" class="timeline-item">
              <span class="timeline-label">红利发放日:</span>
              <span class="timeline-value">{{ selectedRecord.paymentDate }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="detailsVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { DividendRecord } from '@/modules/market/parsers/dividendsSplitsParser'

// Props
interface Props {
  dividendHistory: DividendRecord[]
}

defineProps<Props>()

// 响应式数据
const detailsVisible = ref(false)
const selectedRecord = ref<DividendRecord | null>(null)

// 提取主要分红方案
const extractMainPlan = (plan: string): string => {
  // 提取类似 "10派2.36元(含税)" 这样的主要方案
  const mainPlanMatch = plan.match(/(\d+派[\d.]+元\(含税\))/)
  if (mainPlanMatch) {
    return mainPlanMatch[1]
  }
  
  // 如果没有找到标准格式，返回前50个字符
  return plan.length > 50 ? plan.substring(0, 50) + '...' : plan
}

// 获取状态类型
const getStatusType = (status: string): string => {
  if (!status) return 'info'
  if (status.includes('实施')) return 'success'
  if (status.includes('决案')) return 'warning'
  if (status.includes('预案')) return 'info'
  return 'info'
}

// 显示详情
const showDetails = (record: DividendRecord) => {
  selectedRecord.value = record
  detailsVisible.value = true
}
</script>

<style scoped>
.dividends-history-card {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.dividends-table {
  margin-top: 16px;
}

.plan-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.plan-main {
  font-weight: 500;
  color: #333;
}

.plan-status {
  margin-top: 4px;
}

.dates-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.date-item {
  display: flex;
  align-items: center;
  font-size: 12px;
}

.date-label {
  color: #666;
  margin-right: 4px;
}

.date-value {
  color: #333;
  font-weight: 500;
}

.details-content {
  padding: 16px 0;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-size: 14px;
  font-weight: 600;
}

.detail-text {
  margin: 0;
  color: #666;
  line-height: 1.6;
  white-space: pre-wrap;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.metric-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 4px;
}

.metric-label {
  color: #666;
  font-size: 12px;
}

.metric-value {
  color: #333;
  font-weight: 600;
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.timeline-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid #f0f0f0;
}

.timeline-item:last-child {
  border-bottom: none;
}

.timeline-label {
  color: #666;
  font-size: 12px;
}

.timeline-value {
  color: #333;
  font-weight: 500;
}
</style>
