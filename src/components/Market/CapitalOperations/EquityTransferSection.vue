<template>
  <div class="equity-transfer-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-content">
          <h3 class="header-title">股权转让</h3>
          <span class="header-subtitle">Equity Transfer</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div class="section-content" v-show="!isCollapsed">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="!data || data.length === 0" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无股权转让数据"
        />
      </div>
      
      <div v-else class="cards-container">
        <div 
          v-for="(item, index) in data" 
          :key="item.id" 
          class="equity-transfer-card"
          :class="{ 'even-card': index % 2 === 0 }"
        >
          <!-- 卡片头部 -->
          <div class="card-header">
            <div class="header-left">
              <el-icon class="card-icon"><TrendCharts /></el-icon>
              <div class="header-info">
                <h4 class="card-title">股权转让</h4>
                <span class="card-date">{{ item.announcementDate }}</span>
              </div>
            </div>
            <div class="header-right">
              <el-tag 
                :type="getProgressType(item.transactionProgress)"
                size="small"
                class="progress-tag"
              >
                {{ item.transactionProgress }}
              </el-tag>
            </div>
          </div>

          <!-- 卡片内容 -->
          <div class="card-content">
            <!-- 交易双方信息 -->
            <div class="transaction-parties">
              <div class="party-item">
                <div class="party-label">出让方</div>
                <div class="party-value">{{ item.transferor }}</div>
              </div>
              <div class="transfer-arrow">
                <el-icon><Right /></el-icon>
              </div>
              <div class="party-item">
                <div class="party-label">受让方</div>
                <div class="party-value">{{ item.transferee }}</div>
              </div>
            </div>

            <!-- 交易标的 -->
            <div class="transaction-target">
              <div class="target-label">交易标的</div>
              <div class="target-value">{{ item.transactionTarget }}</div>
            </div>

            <!-- 交易金额和股数 -->
            <div class="transaction-details">
              <div class="detail-item">
                <div class="detail-label">交易金额</div>
                <div class="detail-value amount">{{ item.transactionAmount }}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">交易股数</div>
                <div class="detail-value shares">{{ item.transactionShares }}</div>
              </div>
            </div>

            <!-- 交易概述 -->
            <div class="transaction-overview">
              <div class="overview-label">交易概述</div>
              <div class="overview-content">
                <div class="overview-text" v-html="formatOverview(item.transactionOverview)"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTag } from 'element-plus'
import { TrendCharts, ArrowDown, Right } from '@element-plus/icons-vue'
import type { EquityTransferItem } from '../../../modules/market/types/capitalOperationsTypes'

interface Props {
  data?: EquityTransferItem[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  loading: false
})

// 折叠状态 - 初始时根据数据状态决定是否折叠
const isCollapsed = ref(!props.data || props.data.length === 0)

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化，当没有数据时默认折叠
watch(() => props.data, (newData) => {
  if (!newData || newData.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { deep: true })

// 格式化函数
const formatOverview = (overview: string) => {
  if (!overview || overview === '--') return '--'
  // 将换行符转换为HTML换行标签
  return overview.replace(/\n/g, '<br>')
}

// 获取交易进度标签类型
const getProgressType = (progress: string) => {
  if (!progress || progress === '--' || progress.trim() === '') return 'info'
  if (progress.includes('进行中')) return 'warning'
  if (progress.includes('已完成') || progress.includes('完成')) return 'success'
  if (progress.includes('终止') || progress.includes('取消')) return 'danger'
  return 'info'
}

</script>

<style scoped>
.equity-transfer-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #f0f9ff;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.2s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.loading-container,
.empty-container {
  padding: 20px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-content {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 卡片容器 */
.cards-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 股权转让卡片 */
.equity-transfer-card {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  overflow: hidden;
}

.equity-transfer-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.equity-transfer-card.even-card {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
}

/* 卡片头部 */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border-bottom: 1px solid #e5e7eb;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-icon {
  font-size: 20px;
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.1);
  border-radius: 8px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.card-date {
  font-size: 12px;
  color: #6b7280;
}

.header-right {
  display: flex;
  align-items: center;
}

.progress-tag {
  font-weight: 500;
}

/* 卡片内容 */
.card-content {
  padding: 20px;
}

/* 交易双方信息 */
.transaction-parties {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.party-item {
  flex: 1;
  text-align: center;
}

.party-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
  font-weight: 500;
}

.party-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 600;
  word-break: break-all;
}

.transfer-arrow {
  color: #3b82f6;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 交易标的 */
.transaction-target {
  margin-bottom: 20px;
  padding: 12px 16px;
  background: #f0f9ff;
  border-radius: 8px;
  border-left: 4px solid #3b82f6;
}

.target-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
  font-weight: 500;
}

.target-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 600;
}

/* 交易详情 */
.transaction-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}

.detail-item {
  padding: 12px 16px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.detail-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
  font-weight: 500;
}

.detail-value {
  font-size: 14px;
  font-weight: 600;
}

.detail-value.amount {
  color: #059669;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.detail-value.shares {
  color: #dc2626;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

/* 交易概述 */
.transaction-overview {
  margin-top: 16px;
}

.overview-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
  font-weight: 500;
}

.overview-content {
  max-height: 120px;
  overflow-y: auto;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.overview-text {
  line-height: 1.6;
  color: #495057;
  font-size: 13px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .section-content {
    padding: 16px;
  }

  .cards-container {
    gap: 12px;
  }

  .equity-transfer-card {
    border-radius: 8px;
  }

  .card-header {
    padding: 12px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .header-left {
    gap: 8px;
  }

  .card-icon {
    font-size: 16px;
    width: 32px;
    height: 32px;
    padding: 6px;
  }

  .card-title {
    font-size: 14px;
  }

  .card-date {
    font-size: 11px;
  }

  .card-content {
    padding: 16px;
  }

  .transaction-parties {
    flex-direction: column;
    gap: 12px;
    padding: 12px;
  }

  .transfer-arrow {
    transform: rotate(90deg);
  }

  .transaction-details {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .detail-item {
    padding: 10px 12px;
  }

  .overview-content {
    padding: 10px 12px;
    max-height: 100px;
  }
}
</style>
