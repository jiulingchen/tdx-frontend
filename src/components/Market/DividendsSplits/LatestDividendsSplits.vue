<template>
  <el-card class="latest-dividends-splits-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span class="card-title">最新分红扩股</span>
        <span class="update-time">更新日期: {{ data?.updateDate }}</span>
      </div>
    </template>
    
    <div class="content">
      <!-- 基本信息 -->
      <div class="info-section">
        <h4 class="section-title">基本信息</h4>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">潜在送转股能力:</span>
            <el-tag :type="data?.potentialBonusAbility ? 'success' : 'info'">
              {{ data?.potentialBonusAbility ? '是' : '否' }}
            </el-tag>
          </div>
          <div class="info-item">
            <span class="label">潜在派现能力:</span>
            <el-tag :type="data?.potentialDividendAbility ? 'success' : 'info'">
              {{ data?.potentialDividendAbility ? '是' : '否' }}
            </el-tag>
          </div>
          <div class="info-item">
            <span class="label">潜在配股资格:</span>
            <el-tag :type="data?.potentialRightsIssueAbility ? 'success' : 'info'">
              {{ data?.potentialRightsIssueAbility ? '是' : '否' }}
            </el-tag>
          </div>
          <div class="info-item">
            <span class="label">连续未分红期数:</span>
            <span class="value">{{ data?.consecutiveNoDividendPeriods }} 期</span>
          </div>
        </div>
      </div>

      <!-- 统计数据 -->
      <div class="stats-section">
        <h4 class="section-title">统计数据</h4>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value">{{ data?.dividendCount }}</div>
            <div class="stat-label">派现次数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ data?.dividendTotalAmount }}</div>
            <div class="stat-label">派现总额</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ data?.bonusCount }}</div>
            <div class="stat-label">送转股次数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ data?.capitalExpansionMultiple }}</div>
            <div class="stat-label">股本扩张倍数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ data?.rightsIssueCount }}</div>
            <div class="stat-label">配股次数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ data?.rightsIssueTotalAmount }}</div>
            <div class="stat-label">配股募资总额</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ data?.additionalIssueCount }}</div>
            <div class="stat-label">增发次数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ data?.additionalIssueTotalAmount }}</div>
            <div class="stat-label">增发募资总额</div>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import type { DividendsSplitsData } from '@/modules/market/parsers/dividendsSplitsParser'

// Props
interface Props {
  data: DividendsSplitsData | null
}

defineProps<Props>()
</script>

<style scoped>
.latest-dividends-splits-card {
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

.update-time {
  font-size: 12px;
  color: #666;
}

.content {
  padding: 16px 0;
}

.section-title {
  margin: 0 0 16px 0;
  color: #333;
  font-size: 14px;
  font-weight: 600;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 8px;
}

.info-section {
  margin-bottom: 24px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.info-item .label {
  font-weight: 500;
  color: #666;
}

.info-item .value {
  color: #333;
  font-weight: 600;
}

.stats-section {
  margin-bottom: 16px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.stat-item:hover {
  background: #e9ecef;
  transform: translateY(-2px);
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}
</style>
