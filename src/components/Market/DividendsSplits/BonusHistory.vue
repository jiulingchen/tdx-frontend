<template>
  <el-card class="bonus-history-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span class="card-title">送转股历史</span>
        <el-tag type="success" size="small">{{ bonusHistory.length }} 次送转股</el-tag>
      </div>
    </template>
    
    <div class="bonus-table">
      <el-table 
        :data="bonusHistory" 
        stripe 
        border
        :max-height="400"
        empty-text="暂无送转股记录"
      >
        <el-table-column prop="year" label="送转股年度" width="100" align="center" />
        
        <el-table-column prop="bonusPlan" label="送转股方案" min-width="200">
          <template #default="{ row }">
            <div class="plan-content">
              <div class="plan-main">{{ extractMainPlan(row.bonusPlan) }}</div>
            </div>
          </template>
        </el-table-column>
        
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
              <div v-if="row.listingDate" class="date-item">
                <span class="date-label">上市日:</span>
                <span class="date-value">{{ row.listingDate }}</span>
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
      title="送转股详情" 
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedRecord" class="details-content">
        <div class="detail-section">
          <h4>送转股方案</h4>
          <p class="detail-text">{{ selectedRecord.bonusPlan }}</p>
        </div>
        
        <div v-if="selectedRecord.remarks" class="detail-section">
          <h4>备注信息</h4>
          <p class="detail-text">{{ selectedRecord.remarks }}</p>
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
            <div v-if="selectedRecord.listingDate" class="timeline-item">
              <span class="timeline-label">送转股上市日:</span>
              <span class="timeline-value">{{ selectedRecord.listingDate }}</span>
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
import type { BonusRecord } from '@/modules/market/parsers/dividendsSplitsParser'

// Props
interface Props {
  bonusHistory: BonusRecord[]
}

defineProps<Props>()

// 响应式数据
const detailsVisible = ref(false)
const selectedRecord = ref<BonusRecord | null>(null)

// 提取主要送转股方案
const extractMainPlan = (plan: string): string => {
  // 提取类似 "10转2股" 或 "10送6股" 这样的主要方案
  const mainPlanMatch = plan.match(/(\d+[转送]\d+股)/)
  if (mainPlanMatch) {
    return mainPlanMatch[1]
  }
  
  // 如果没有找到标准格式，返回前50个字符
  return plan.length > 50 ? plan.substring(0, 50) + '...' : plan
}

// 显示详情
const showDetails = (record: BonusRecord) => {
  selectedRecord.value = record
  detailsVisible.value = true
}
</script>

<style scoped>
.bonus-history-card {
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

.bonus-table {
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
