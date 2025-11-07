<template>
  <el-card class="subscription-redemption-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><ShoppingCart /></el-icon>
          <div class="header-content">
            <h3 class="header-title">申购与赎回</h3>
            <span class="header-subtitle">ETF申购赎回相关信息</span>
          </div>
        </div>
      </div>
    </template>
    <div class="card-content">
      <div v-if="!hasData" class="empty-state">
        <div class="empty-content">
          <el-icon class="empty-icon"><ShoppingCart /></el-icon>
          <h4 class="empty-title">暂无申购赎回信息</h4>
          <p class="empty-description">当前ETF还没有申购赎回数据</p>
        </div>
      </div>
      <div v-else class="info-sections">
        <!-- 认购信息 -->
        <div class="info-section" v-if="hasSubscriptionInfo">
          <div class="section-header">
            <el-icon class="section-icon"><Document /></el-icon>
            <h4 class="section-title">认购信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="subscriptionRedemption.subscriptionStartDate">
                <div class="info-label">认购起始日</div>
                <div class="info-value date-text">{{ cleanPipeChar(subscriptionRedemption.subscriptionStartDate) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.subscriptionEndDate">
                <div class="info-label">认购截止日</div>
                <div class="info-value date-text">{{ cleanPipeChar(subscriptionRedemption.subscriptionEndDate) }}</div>
              </div>
              <div class="info-item full-width" v-if="subscriptionRedemption.subscriptionFee">
                <div class="info-label">认购费率</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.subscriptionFee) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 申购信息 -->
        <div class="info-section" v-if="hasPurchaseInfo">
          <div class="section-header">
            <el-icon class="section-icon"><Plus /></el-icon>
            <h4 class="section-title">申购信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="subscriptionRedemption.purchaseStartDate">
                <div class="info-label">申购起始日</div>
                <div class="info-value date-text">{{ cleanPipeChar(subscriptionRedemption.purchaseStartDate) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.purchaseCode">
                <div class="info-label">申购代码</div>
                <div class="info-value">
                  <el-tag class="info-tag code-tag" type="primary">{{ cleanPipeChar(subscriptionRedemption.purchaseCode) }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.minPurchase">
                <div class="info-label">最小申购单位</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.minPurchase) }} 份</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.purchaseUnit">
                <div class="info-label">申购单位</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.purchaseUnit) }} 份</div>
              </div>
              <div class="info-item full-width" v-if="subscriptionRedemption.purchaseFee">
                <div class="info-label">申购费率</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.purchaseFee) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.purchaseTime">
                <div class="info-label">申购时间</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.purchaseTime) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.purchaseMethod">
                <div class="info-label">申购方式</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.purchaseMethod) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.purchaseChannel">
                <div class="info-label">申购渠道</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.purchaseChannel) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 赎回信息 -->
        <div class="info-section" v-if="hasRedemptionInfo">
          <div class="section-header">
            <el-icon class="section-icon"><Minus /></el-icon>
            <h4 class="section-title">赎回信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="subscriptionRedemption.redemptionStartDate">
                <div class="info-label">赎回起始日</div>
                <div class="info-value date-text">{{ cleanPipeChar(subscriptionRedemption.redemptionStartDate) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.minRedemption">
                <div class="info-label">最小赎回单位</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.minRedemption) }} 份</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.redemptionUnit">
                <div class="info-label">赎回单位</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.redemptionUnit) }} 份</div>
              </div>
              <div class="info-item full-width" v-if="subscriptionRedemption.redemptionFee">
                <div class="info-label">赎回费率</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.redemptionFee) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.redemptionTime">
                <div class="info-label">赎回时间</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.redemptionTime) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.redemptionMethod">
                <div class="info-label">赎回方式</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.redemptionMethod) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.redemptionChannel">
                <div class="info-label">赎回渠道</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.redemptionChannel) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 交易信息 -->
        <div class="info-section" v-if="hasTradingInfo">
          <div class="section-header">
            <el-icon class="section-icon"><ShoppingBag /></el-icon>
            <h4 class="section-title">交易信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="subscriptionRedemption.tradingUnit">
                <div class="info-label">交易单位</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.tradingUnit) }} 份</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.settlementDays">
                <div class="info-label">结算周期</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.settlementDays) }} 天</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.tradingHours">
                <div class="info-label">交易时间</div>
                <div class="info-value">{{ cleanPipeChar(subscriptionRedemption.tradingHours) }}</div>
              </div>
              <div class="info-item" v-if="subscriptionRedemption.tradingMarket">
                <div class="info-label">交易市场</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="warning">{{ cleanPipeChar(subscriptionRedemption.tradingMarket) }}</el-tag>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 备注信息 -->
        <div class="info-section" v-if="subscriptionRedemption.notes">
          <div class="section-header">
            <el-icon class="section-icon"><InfoFilled /></el-icon>
            <h4 class="section-title">备注信息</h4>
          </div>
          <div class="section-content">
            <div class="notes-content">
              <div class="notes-text">{{ cleanPipeChar(subscriptionRedemption.notes) }}</div>
            </div>
          </div>
        </div>

        <!-- 其他信息 -->
        <div class="info-section" v-if="hasOtherInfo">
          <div class="section-header">
            <el-icon class="section-icon"><InfoFilled /></el-icon>
            <h4 class="section-title">其他信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div 
                v-for="(value, key) in otherInfo" 
                :key="key" 
                class="info-item"
              >
                <div class="info-label">{{ getLabel(key) }}</div>
                <div class="info-value">{{ cleanPipeChar(value) }}</div>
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
import { ShoppingCart, Plus, Minus, ShoppingBag, InfoFilled, Document } from '@element-plus/icons-vue'
import type { SubscriptionRedemptionInfo } from '@/modules/etf/etfInfoParser'

const props = defineProps<{
  subscriptionRedemption: SubscriptionRedemptionInfo
}>()

// 清理文本中的"｜"符号
const cleanPipeChar = (text: string | undefined): string => {
  if (!text) return ''
  return text.replace(/｜/g, '').trim()
}

// 计算是否有数据
const hasData = computed(() => {
  return Object.keys(props.subscriptionRedemption).length > 0
})

// 计算是否有认购信息
const hasSubscriptionInfo = computed(() => {
  return !!(props.subscriptionRedemption.subscriptionStartDate || 
    props.subscriptionRedemption.subscriptionEndDate || 
    props.subscriptionRedemption.subscriptionFee)
})

// 计算是否有申购信息
const hasPurchaseInfo = computed(() => {
  return !!(props.subscriptionRedemption.purchaseStartDate || 
    props.subscriptionRedemption.purchaseCode || 
    props.subscriptionRedemption.minPurchase || 
    props.subscriptionRedemption.purchaseUnit || 
    props.subscriptionRedemption.purchaseFee || 
    props.subscriptionRedemption.purchaseTime || 
    props.subscriptionRedemption.purchaseMethod || 
    props.subscriptionRedemption.purchaseChannel)
})

// 计算是否有赎回信息
const hasRedemptionInfo = computed(() => {
  return !!(props.subscriptionRedemption.redemptionStartDate || 
    props.subscriptionRedemption.minRedemption || 
    props.subscriptionRedemption.redemptionUnit || 
    props.subscriptionRedemption.redemptionFee || 
    props.subscriptionRedemption.redemptionTime || 
    props.subscriptionRedemption.redemptionMethod || 
    props.subscriptionRedemption.redemptionChannel)
})

// 计算是否有交易信息
const hasTradingInfo = computed(() => {
  return !!(props.subscriptionRedemption.tradingUnit || 
    props.subscriptionRedemption.settlementDays || 
    props.subscriptionRedemption.tradingHours || 
    props.subscriptionRedemption.tradingMarket)
})

// 计算其他信息
const otherInfo = computed(() => {
  const excludedKeys = [
    'fundName',
    'subscriptionStartDate', 'subscriptionEndDate', 'subscriptionFee',
    'minPurchase', 'purchaseUnit', 'purchaseFee', 'purchaseStartDate', 'purchaseCode', 'purchaseTime', 'purchaseMethod', 'purchaseChannel',
    'minRedemption', 'redemptionUnit', 'redemptionFee', 'redemptionStartDate', 'redemptionTime', 'redemptionMethod', 'redemptionChannel',
    'tradingUnit', 'settlementDays', 'tradingHours', 'tradingMarket',
    'notes'
  ]
  
  const other: Record<string, string> = {}
  for (const [key, value] of Object.entries(props.subscriptionRedemption)) {
    if (!excludedKeys.includes(key) && value !== undefined && value !== null && value !== '') {
      other[key] = value
    }
  }
  return other
})

// 计算是否有其他信息
const hasOtherInfo = computed(() => Object.keys(otherInfo.value).length > 0)

// 获取字段的中文标签
const getLabel = (key: string): string => {
  const labelMap: Record<string, string> = {
    subscriptionRules: '申购规则',
    redemptionRules: '赎回规则',
    riskWarning: '风险提示'
  }
  
  return labelMap[key] || key
}
</script>

<style scoped>
.subscription-redemption-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.subscription-redemption-card:hover {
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
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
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
  color: #e6a23c;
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

.date-text {
  color: #67c23a;
  font-weight: 500;
}

.code-tag {
  font-weight: 600;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.notes-content {
  padding: 16px;
  background: #ffffff;
  border-radius: 6px;
  border: 1px solid #f0f2f5;
}

.notes-text {
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
  word-break: break-word;
}

.info-tag {
  margin-right: 6px;
  margin-bottom: 4px;
  font-weight: 500;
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

