<template>
  <el-card class="ipo-info-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          <div class="header-content">
            <h3 class="header-title">发行上市</h3>
            <span class="header-subtitle" v-if="ipoInfo.listDate">
              {{ ipoInfo.listDate }} 上市
            </span>
          </div>
        </div>
      </div>
    </template>
    
    <div class="card-content">
      <div class="ipo-sections">
        <!-- 基本信息 -->
        <div class="ipo-section">
          <h4 class="section-title">
            <el-icon class="section-icon"><Calendar /></el-icon>
            基本信息
          </h4>
          <div class="info-grid">
            <div class="info-item">
              <label class="info-label">上市日期</label>
              <div class="info-value date-text">{{ ipoInfo.listDate || '-' }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.onlineIssueDate">
              <label class="info-label">网上发行日期</label>
              <div class="info-value date-text">{{ ipoInfo.onlineIssueDate || '-' }}</div>
            </div>
            <div class="info-item">
              <label class="info-label">发行方式</label>
              <el-tag class="info-tag" type="primary">{{ ipoInfo.method || '-' }}</el-tag>
            </div>
            <div class="info-item">
              <label class="info-label">每股面值(元)</label>
              <div class="info-value price-text">{{ ipoInfo.faceValue || '-' }}</div>
            </div>
          </div>
        </div>

        <!-- 发行信息 -->
        <div class="ipo-section">
          <h4 class="section-title">
            <el-icon class="section-icon"><Money /></el-icon>
            发行信息
          </h4>
          <div class="info-grid">
            <div class="info-item">
              <label class="info-label">发行量</label>
              <div class="info-value volume-text">
                {{ formatVolume(ipoInfo.issueVolume, ipoInfo.issueVolumeUnit) }}
              </div>
            </div>
            <div class="info-item">
              <label class="info-label">每股发行价(元)</label>
              <div class="info-value price-text">{{ ipoInfo.issuePrice || '-' }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.oldShareholderVolume">
              <label class="info-label">老股东发售总量</label>
              <div class="info-value volume-text">{{ formatVolume(ipoInfo.oldShareholderVolume) }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.oldShareholderRatio">
              <label class="info-label">老股东发售占比(%)</label>
              <div class="info-value ratio-text">{{ ipoInfo.oldShareholderRatio || '-' }}</div>
            </div>
          </div>
        </div>

        <!-- 资金信息 -->
        <div class="ipo-section">
          <h4 class="section-title">
            <el-icon class="section-icon"><Wallet /></el-icon>
            资金信息
          </h4>
          <div class="info-grid">
            <div class="info-item">
              <label class="info-label">发行总市值(元)</label>
              <div class="info-value money-text">{{ formatMoney(ipoInfo.totalMv) }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.issueFee">
              <label class="info-label">发行费用(元)</label>
              <div class="info-value money-text">{{ formatMoney(ipoInfo.issueFee) }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.netProceeds">
              <label class="info-label">募集资金净额(元)</label>
              <div class="info-value money-text">{{ formatMoney(ipoInfo.netProceeds) }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.secondaryMarketRate">
              <label class="info-label">二级市场配售中签率(%)</label>
              <div class="info-value ratio-text">{{ ipoInfo.secondaryMarketRate || '-' }}</div>
            </div>
          </div>
        </div>

        <!-- 认购信息 -->
        <div class="ipo-section" v-if="hasSubscriptionData">
          <h4 class="section-title">
            <el-icon class="section-icon"><User /></el-icon>
            认购信息
          </h4>
          <div class="info-grid">
            <div class="info-item" v-if="ipoInfo.onlineOversubscription">
              <label class="info-label">网上超额认购倍数</label>
              <div class="info-value ratio-text">{{ ipoInfo.onlineOversubscription || '-' }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.offlineOversubscription">
              <label class="info-label">网下超额认购倍数</label>
              <div class="info-value ratio-text">{{ ipoInfo.offlineOversubscription || '-' }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.offlineValidVolume">
              <label class="info-label">网下有效申购总量</label>
              <div class="info-value volume-text">{{ formatVolume(ipoInfo.offlineValidVolume) }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.paidUpShares">
              <label class="info-label">缴款认购股份数</label>
              <div class="info-value volume-text">{{ formatVolume(ipoInfo.paidUpShares) }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.abandonedShares">
              <label class="info-label">放弃认购股份数</label>
              <div class="info-value volume-text">{{ formatVolume(ipoInfo.abandonedShares) }}</div>
            </div>
          </div>
        </div>

        <!-- 首日表现 -->
        <div class="ipo-section" v-if="hasFirstDayData">
          <h4 class="section-title">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            首日表现
          </h4>
          <div class="info-grid">
            <div class="info-item">
              <label class="info-label">首日开盘价(元)</label>
              <div class="info-value price-text">{{ ipoInfo.firstOpen || '-' }}</div>
            </div>
            <div class="info-item">
              <label class="info-label">首日收盘价(元)</label>
              <div class="info-value price-text">{{ ipoInfo.firstClose || '-' }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.dilutedPe">
              <label class="info-label">每股摊薄市盈率</label>
              <div class="info-value ratio-text">{{ ipoInfo.dilutedPe || '-' }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.weightedPe">
              <label class="info-label">每股加权市盈率</label>
              <div class="info-value ratio-text">{{ ipoInfo.weightedPe || '-' }}</div>
            </div>
          </div>
        </div>

        <!-- 机构信息 -->
        <div class="ipo-section" v-if="hasInstitutionData">
          <h4 class="section-title">
            <el-icon class="section-icon"><OfficeBuilding /></el-icon>
            机构信息
          </h4>
          <div class="info-grid">
            <div class="info-item" v-if="ipoInfo.underwriter">
              <label class="info-label">主承销商</label>
              <div class="info-value institution-text">{{ ipoInfo.underwriter || '-' }}</div>
            </div>
            <div class="info-item" v-if="ipoInfo.sponsor">
              <label class="info-label">保荐人</label>
              <div class="info-value institution-text">{{ ipoInfo.sponsor || '-' }}</div>
            </div>
          </div>
        </div>

        <!-- 无数据状态 -->
        <div v-if="!hasAnyData" class="empty-state">
          <div class="empty-content">
            <el-icon class="empty-icon"><TrendCharts /></el-icon>
            <h4 class="empty-title">暂无发行上市信息</h4>
            <p class="empty-description">当前公司还没有发行上市信息</p>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { 
  TrendCharts, 
  Calendar, 
  Money, 
  Wallet, 
  User, 
  OfficeBuilding 
} from '@element-plus/icons-vue'
import type { IpoInfo } from '../../../modules/market/companyProfile'

const props = defineProps<{
  ipoInfo: IpoInfo
}>()

// 计算是否有数据
const hasAnyData = computed(() => {
  return props.ipoInfo.listDate || 
         props.ipoInfo.issueVolume || 
         props.ipoInfo.issuePrice || 
         props.ipoInfo.totalMv ||
         props.ipoInfo.underwriter
})

const hasSubscriptionData = computed(() => {
  return props.ipoInfo.onlineOversubscription || 
         props.ipoInfo.offlineOversubscription || 
         props.ipoInfo.offlineValidVolume ||
         props.ipoInfo.paidUpShares ||
         props.ipoInfo.abandonedShares
})

const hasFirstDayData = computed(() => {
  return props.ipoInfo.firstOpen || 
         props.ipoInfo.firstClose || 
         props.ipoInfo.dilutedPe ||
         props.ipoInfo.weightedPe
})

const hasInstitutionData = computed(() => {
  return props.ipoInfo.underwriter || props.ipoInfo.sponsor
})

// 格式化函数
const formatVolume = (volume: string, unit?: string): string => {
  if (!volume) return '-'
  const unitStr = unit || '股'
  return `${volume}${unitStr}`
}

const formatMoney = (money: string): string => {
  if (!money) return '-'
  const num = parseFloat(money.replace(/[^\d.]/g, ''))
  if (isNaN(num)) return money
  
  if (num >= 100000000) {
    return (num / 100000000).toFixed(2) + '亿'
  } else if (num >= 10000) {
    return (num / 10000).toFixed(2) + '万'
  }
  return num.toLocaleString('zh-CN')
}
</script>

<style scoped>
.ipo-info-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.ipo-info-card:hover {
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

.ipo-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ipo-section {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.ipo-section:hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.section-icon {
  font-size: 16px;
  color: #409eff;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  font-weight: 500;
  color: #909399;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 14px;
  color: #303133;
  line-height: 1.4;
  word-break: break-word;
}

.date-text {
  color: #67c23a;
  font-weight: 500;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
}

.price-text {
  color: #e6a23c;
  font-weight: 600;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
}

.volume-text {
  color: #409eff;
  font-weight: 500;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
}

.money-text {
  color: #f56c6c;
  font-weight: 600;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
}

.ratio-text {
  color: #909399;
  font-weight: 500;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
}

.institution-text {
  color: #606266;
  font-weight: 500;
}

.info-tag {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 500;
  width: fit-content;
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
  
  .ipo-sections {
    gap: 16px;
  }
  
  .ipo-section {
    padding: 12px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .section-title {
    font-size: 13px;
  }
  
  .info-value {
    font-size: 13px;
  }
}
</style>
