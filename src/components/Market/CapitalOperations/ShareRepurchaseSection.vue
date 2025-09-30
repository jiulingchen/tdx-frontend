<template>
  <div class="share-repurchase-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-content">
          <h3 class="header-title">股份回购</h3>
          <span class="header-subtitle">Share Repurchase</span>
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
          description="暂无股份回购数据"
        />
      </div>
      
      <div v-else class="cards-container">
        <div 
          v-for="(item, index) in data" 
          :key="item.id" 
          class="share-repurchase-card"
          :class="{ 'even-card': index % 2 === 0 }"
        >
          <!-- 卡片头部 -->
          <div class="card-header">
            <div class="header-left">
              <el-icon class="card-icon"><TrendCharts /></el-icon>
              <div class="header-info">
                <h4 class="card-title">股份回购</h4>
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
            <!-- 回购计划信息 -->
            <div class="repurchase-plan">
              <h5 class="section-title">回购计划</h5>
              <div class="plan-grid">
                <div class="plan-item">
                  <div class="plan-label">数量范围</div>
                  <div class="plan-value">
                    {{ item.minRepurchaseShares }} - {{ item.maxRepurchaseShares }}
                  </div>
                </div>
                <div class="plan-item">
                  <div class="plan-label">金额范围</div>
                  <div class="plan-value">
                    {{ item.minRepurchaseAmount }} - {{ item.maxRepurchaseAmount }}
                  </div>
                </div>
                <div class="plan-item">
                  <div class="plan-label">价格范围</div>
                  <div class="plan-value">
                    <div class="price-range">
                      <span class="price-item min-price">
                        <span class="price-label">最低</span>
                        <span class="price-value">{{ formatPrice(item.minRepurchasePrice) }}</span>
                      </span>
                      <span class="price-separator">~</span>
                      <span class="price-item max-price">
                        <span class="price-label">最高</span>
                        <span class="price-value">{{ formatPrice(item.maxRepurchasePrice) }}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div class="plan-item">
                  <div class="plan-label">截止日期</div>
                  <div class="plan-value">{{ item.deadlineDate }}</div>
                </div>
              </div>
            </div>

            <!-- 实际执行情况 -->
            <div class="repurchase-actual">
              <h5 class="section-title">执行情况</h5>
              <div class="actual-grid">
                <div class="actual-item">
                  <div class="actual-label">已回购股数</div>
                  <div class="actual-value shares">{{ item.actualRepurchaseShares }}</div>
                </div>
                <div class="actual-item">
                  <div class="actual-label">已回购金额</div>
                  <div class="actual-value amount">{{ item.actualRepurchaseAmount }}</div>
                </div>
                <div class="actual-item price-range-item">
                  <div class="actual-label">价格区间</div>
                  <div class="actual-value">
                    <div class="price-range">
                      <span class="price-item min-price">
                        <span class="price-label">最低</span>
                        <span class="price-value">{{ formatPrice(item.actualMinPrice) }}</span>
                      </span>
                      <span class="price-separator">~</span>
                      <span class="price-item max-price">
                        <span class="price-label">最高</span>
                        <span class="price-value">{{ formatPrice(item.actualMaxPrice) }}</span>
                      </span>
                    </div>
                  </div>
                </div>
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
import { TrendCharts, ArrowDown } from '@element-plus/icons-vue'
import type { ShareRepurchaseItem } from '../../../modules/market/types/capitalOperationsTypes'

interface Props {
  data?: ShareRepurchaseItem[]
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

// 获取交易进度标签类型
const getProgressType = (progress: string) => {
  if (!progress || progress === '--' || progress.trim() === '') return 'info'
  if (progress.includes('完成')) return 'success'
  if (progress.includes('进行中')) return 'warning'
  if (progress.includes('终止') || progress.includes('取消')) return 'danger'
  return 'info'
}

// 格式化价格显示
const formatPrice = (price: string) => {
  if (!price || price === '--' || price === '-') return '--'
  
  // 如果是数字，添加元单位
  const numPrice = parseFloat(price)
  if (!isNaN(numPrice)) {
    return `${price}元`
  }
  
  return price
}

</script>

<style scoped>
.share-repurchase-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
}

.share-repurchase-section:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  border-radius: 8px 8px 0 0;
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
  transition: all 0.3s ease;
}

.header-icon:hover {
  background: #e1f5fe;
  transform: scale(1.1);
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
  padding: 40px 20px;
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

/* 股份回购卡片 */
.share-repurchase-card {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  overflow: hidden;
}

.share-repurchase-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.share-repurchase-card.even-card {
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

/* 回购计划 */
.repurchase-plan {
  margin-bottom: 24px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 2px solid #e5e7eb;
}

.plan-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.plan-item {
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.plan-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
  font-weight: 500;
}

.plan-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 600;
  word-break: break-all;
}

/* 实际执行情况 */
.repurchase-actual {
  margin-top: 16px;
}

.actual-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.actual-item {
  padding: 12px 16px;
  background: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #bae6fd;
}

.actual-label {
  font-size: 12px;
  color: #0369a1;
  margin-bottom: 4px;
  font-weight: 500;
}

.actual-value {
  font-size: 14px;
  font-weight: 600;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.actual-value.shares {
  color: #dc2626;
}

.actual-value.amount {
  color: #059669;
}

.actual-value.price {
  color: #7c3aed;
}

/* 价格范围样式 */
.price-range {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.price-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  border-radius: 6px;
  min-width: 60px;
}

.price-item.min-price {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.price-item.max-price {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.2);
}

.price-label {
  font-size: 10px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.price-value {
  font-size: 13px;
  font-weight: 600;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.min-price .price-value {
  color: #dc2626;
}

.max-price .price-value {
  color: #059669;
}

.price-separator {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  margin: 0 4px;
}

/* 价格区间项目特殊样式 */
.price-range-item {
  grid-column: 1 / -1;
  background: #f0f9ff !important;
  border: 1px solid #bae6fd !important;
}

.price-range-item .actual-label {
  color: #0369a1;
  margin-bottom: 8px;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .section-content {
    padding: 16px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .header-icon {
    width: 32px;
    height: 32px;
    font-size: 18px;
  }

  .cards-container {
    gap: 12px;
  }

  .share-repurchase-card {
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

  .plan-grid,
  .actual-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .plan-item,
  .actual-item {
    padding: 10px 12px;
  }

  .price-range {
    flex-direction: column;
    gap: 6px;
  }

  .price-separator {
    transform: rotate(90deg);
    margin: 2px 0;
  }

  .price-item {
    min-width: 80px;
  }
}
</style>