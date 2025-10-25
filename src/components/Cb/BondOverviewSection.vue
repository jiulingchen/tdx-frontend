<template>
  <el-card class="bond-overview-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Document /></el-icon>
          <div class="header-content">
            <h3 class="header-title">转债概况</h3>
            <span class="header-subtitle">可转债基本信息</span>
          </div>
        </div>
      </div>
    </template>
    <div class="card-content">
      <div v-if="!hasData" class="empty-state">
        <div class="empty-content">
          <el-icon class="empty-icon"><Document /></el-icon>
          <h4 class="empty-title">暂无转债概况数据</h4>
          <p class="empty-description">当前可转债还没有概况数据</p>
        </div>
      </div>
      <div v-else class="info-sections">
        <!-- 基本信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><Document /></el-icon>
            <h4 class="section-title">基本信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="bondOverview.bondCode || bondOverview.bondName">
                <div class="info-label">债券信息</div>
                <div class="info-value">
                  <el-tag class="info-tag code-tag" type="primary">{{ bondOverview.bondCode || '-' }}</el-tag>
                  <el-tag class="info-tag" type="primary">{{ bondOverview.bondName || '-' }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="bondOverview.bondFullName">
                <div class="info-label">债券全称</div>
                <div class="info-value">{{ bondOverview.bondFullName }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.issuer">
                <div class="info-label">发行人</div>
                <div class="info-value">{{ bondOverview.issuer }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.bondType">
                <div class="info-label">债券类型</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="success">{{ bondOverview.bondType }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="bondOverview.tradingMarket">
                <div class="info-label">交易市场</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="warning">{{ bondOverview.tradingMarket }}</el-tag>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 发行信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">发行信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="bondOverview.issueSize">
                <div class="info-label">发行规模</div>
                <div class="info-value capital-text">{{ bondOverview.issueSize }} 亿元</div>
              </div>
              <div class="info-item" v-if="bondOverview.term">
                <div class="info-label">期限</div>
                <div class="info-value">{{ bondOverview.term }} 年</div>
              </div>
              <div class="info-item" v-if="bondOverview.issuePrice">
                <div class="info-label">发行价格</div>
                <div class="info-value">{{ bondOverview.issuePrice }} 元</div>
              </div>
              <div class="info-item" v-if="bondOverview.latestSize">
                <div class="info-label">最新规模</div>
                <div class="info-value">{{ bondOverview.latestSize }} 亿元</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 时间信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><Clock /></el-icon>
            <h4 class="section-title">时间信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="bondOverview.issueDate">
                <div class="info-label">发行日期</div>
                <div class="info-value date-text">{{ bondOverview.issueDate }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.listingDate">
                <div class="info-label">上市日期</div>
                <div class="info-value date-text">{{ bondOverview.listingDate }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.conversionStartDate">
                <div class="info-label">转股起始日</div>
                <div class="info-value date-text">{{ bondOverview.conversionStartDate }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.conversionEndDate">
                <div class="info-label">转股截止日</div>
                <div class="info-value date-text">{{ bondOverview.conversionEndDate }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.redemptionDate">
                <div class="info-label">兑付日期</div>
                <div class="info-value date-text">{{ bondOverview.redemptionDate }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.delistingDate">
                <div class="info-label">摘牌日期</div>
                <div class="info-value date-text">{{ bondOverview.delistingDate }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 价格信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><PriceTag /></el-icon>
            <h4 class="section-title">价格信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="bondOverview.latestConversionPrice">
                <div class="info-label">最新转股价</div>
                <div class="info-value">{{ bondOverview.latestConversionPrice }} 元</div>
              </div>
              <div class="info-item" v-if="bondOverview.firstRate">
                <div class="info-label">首期利率</div>
                <div class="info-value">{{ bondOverview.firstRate }}%</div>
              </div>
              <div class="info-item" v-if="bondOverview.latestRate">
                <div class="info-label">最新利率</div>
                <div class="info-value">{{ bondOverview.latestRate }}%</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 评级信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><Star /></el-icon>
            <h4 class="section-title">评级信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="bondOverview.bondCreditRating">
                <div class="info-label">债券信用级别</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="success">{{ bondOverview.bondCreditRating }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="bondOverview['主体CreditRating']">
                <div class="info-label">主体信用级别</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="success">{{ bondOverview['主体CreditRating'] }}</el-tag>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 其他信息 -->
        <div class="info-section">
          <div class="section-header">
            <el-icon class="section-icon"><InfoFilled /></el-icon>
            <h4 class="section-title">其他信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="bondOverview.issueMethod">
                <div class="info-label">发行方式</div>
                <div class="info-value">{{ bondOverview.issueMethod }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.underwritingMethod">
                <div class="info-label">承销方式</div>
                <div class="info-value">{{ bondOverview.underwritingMethod }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.interestMethod">
                <div class="info-label">计息方式</div>
                <div class="info-value">{{ bondOverview.interestMethod }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.redemptionMethod">
                <div class="info-label">兑付方式</div>
                <div class="info-value">{{ bondOverview.redemptionMethod }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.hasRights">
                <div class="info-label">是否含权</div>
                <div class="info-value">{{ bondOverview.hasRights }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.hasDebtPlan">
                <div class="info-label">是否有偿债计划</div>
                <div class="info-value">{{ bondOverview.hasDebtPlan }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.isGuaranteed">
                <div class="info-label">是否担保</div>
                <div class="info-value">{{ bondOverview.isGuaranteed }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.rateClause">
                <div class="info-label">利率条款描述</div>
                <div class="info-value">{{ bondOverview.rateClause }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.leadUnderwriter">
                <div class="info-label">主承销商</div>
                <div class="info-value">{{ bondOverview.leadUnderwriter }}</div>
              </div>
              <div class="info-item" v-if="bondOverview.creditRatingAgency">
                <div class="info-label">信用评级机构</div>
                <div class="info-value">{{ bondOverview.creditRatingAgency }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Document, TrendCharts, Clock, PriceTag, Star, InfoFilled } from '@element-plus/icons-vue'
import type { BondOverview } from '@/modules/cb/cbInfoParser'

const props = defineProps<{
  bondOverview: BondOverview
}>()

// 计算是否有数据，避免在模板中重复计算
const hasData = computed(() => Object.keys(props.bondOverview).length > 0)

// 过滤掉空值的字段，只显示有值的字段
const filteredBondOverview = computed(() => {
  const filtered: Record<string, string | undefined> = {}
  for (const [key, value] of Object.entries(props.bondOverview)) {
    if (value !== undefined && value !== null && value !== '') {
      filtered[key] = value
    }
  }
  return filtered
})
</script>

<style scoped>
.bond-overview-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.bond-overview-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f2f5;
  background: #fafbfc;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #f0f9ff;
  padding: 8px;
  border-radius: 6px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
  font-weight: 400;
}

.card-content {
  padding: 20px;
}

.info-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-section {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.info-section:hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.section-icon {
  font-size: 16px;
  color: #409eff;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.section-content {
  color: #606266;
  line-height: 1.6;
  font-size: 14px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: #ffffff;
  border-radius: 6px;
  border: 1px solid #f0f2f5;
  transition: all 0.2s ease;
}

.info-item:hover {
  background: #f8f9fa;
  border-color: #e4e7ed;
}

.info-label {
  font-size: 12px;
  color: #909399;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  word-break: break-word;
}

.capital-text {
  font-weight: 600;
  color: #e6a23c;
}

.date-text {
  color: #67c23a;
  font-weight: 500;
}

.info-tag {
  margin-right: 6px;
  margin-bottom: 4px;
  font-weight: 500;
}

.code-tag {
  font-weight: 600;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
}

.empty-title {
  font-size: 16px;
  color: #909399;
  margin: 0;
  font-weight: 500;
}

.empty-description {
  color: #c0c4cc;
  margin: 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }

  .info-sections {
    gap: 16px;
  }

  .info-section {
    padding: 12px;
  }

  .info-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .info-item {
    padding: 10px;
  }

  .section-title {
    font-size: 13px;
  }

  .info-value {
    font-size: 13px;
  }
}
</style>