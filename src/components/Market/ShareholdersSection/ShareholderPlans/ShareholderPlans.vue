<template>
  <div class="shareholder-plans">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-content">
          <h3 class="header-title">股东增减持计划</h3>
          <span class="header-subtitle">Shareholder Plans</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <!-- 内容区域 -->
    <div v-show="!isCollapsed">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="4" animated />
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-container">
        <el-empty 
          :image-size="60" 
          description="获取增减持计划数据失败"
        >
          <template #description>
            <p class="error-message">{{ error }}</p>
          </template>
        </el-empty>
      </div>

      <!-- 空数据状态 -->
      <div v-else-if="isEmpty" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无增减持计划数据"
        />
      </div>

      <!-- 数据展示 -->
      <div v-else-if="data" class="data-container">
      <!-- 计划列表 -->
      <div class="plans-list">
        <div 
          v-for="(plan, index) in data.plans" 
          :key="index" 
          class="plan-card"
        >
          <div class="plan-header">
            <div class="plan-title">
              <el-icon class="plan-icon" :class="getPlanTypeClass(plan.type)">
                <component :is="getPlanTypeIcon(plan.type)" />
              </el-icon>
              <span class="plan-type">{{ plan.type }}</span>
              <el-tag 
                :type="getPlanStatusTag(plan.status)" 
                size="small"
                class="status-tag"
              >
                {{ plan.status }}
              </el-tag>
            </div>
            <div class="plan-date">{{ plan.announceDate }}</div>
          </div>

          <div class="plan-content">
            <div class="plan-info">
              <div class="info-row">
                <span class="info-label">股东名称：</span>
                <span class="info-value">{{ plan.shareholderName }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">计划数量：</span>
                <span class="info-value highlight">{{ plan.planAmount }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">计划比例：</span>
                <span class="info-value highlight">{{ plan.planRatio }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">计划期间：</span>
                <span class="info-value">{{ plan.planPeriod }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">计划价格：</span>
                <span class="info-value">{{ plan.planPrice || '--' }}</span>
              </div>
            </div>

            <div v-if="plan.description" class="plan-description">
              <div class="description-label">计划说明：</div>
              <div class="description-content">{{ plan.description }}</div>
            </div>

            <!-- 执行情况 -->
            <div v-if="plan.execution" class="execution-info">
              <div class="execution-header">
                <el-icon class="execution-icon"><Check /></el-icon>
                <span class="execution-title">执行情况</span>
              </div>
              <div class="execution-details">
                <div class="execution-row">
                  <span class="execution-label">已执行数量：</span>
                  <span class="execution-value">{{ plan.execution.executedAmount }}</span>
                </div>
                <div class="execution-row">
                  <span class="execution-label">执行比例：</span>
                  <span class="execution-value">{{ plan.execution.executedRatio }}</span>
                </div>
                <div class="execution-row">
                  <span class="execution-label">执行进度：</span>
                  <el-progress 
                    :percentage="getExecutionProgress(plan.execution.executedRatio)" 
                    :color="getProgressColor(plan.type)"
                    :stroke-width="6"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="statistics">
        <div class="stat-item">
          <div class="stat-label">总计划数</div>
          <div class="stat-value">{{ data.totalPlans }}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">增持计划</div>
          <div class="stat-value increase">{{ data.increasePlans }}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">减持计划</div>
          <div class="stat-value decrease">{{ data.decreasePlans }}</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">已完成</div>
          <div class="stat-value completed">{{ data.completedPlans }}</div>
        </div>
      </div>

      <!-- 更新信息 -->
      <div class="update-info">
        <span class="update-label">数据更新时间：</span>
        <span class="update-value">{{ data.updateDate || '--' }}</span>
      </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTag, ElProgress } from 'element-plus'
import { TrendCharts, Check, ArrowUp, ArrowDown, Minus } from '@element-plus/icons-vue'
import { useShareholderPlans } from '../../../../modules/market/shareholderPlans'
import type { ShareholderPlansProps } from '../../../../modules/market/types/shareholderPlansTypes'

// Props
const props = defineProps<ShareholderPlansProps>()

// 使用股东增减持计划数据
const { loading, error, data, hasData, isEmpty } = useShareholderPlans(props)

// 折叠状态 - 初始时根据数据状态决定是否折叠
const isCollapsed = ref(isEmpty.value)

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化，当没有数据时默认折叠
watch(() => isEmpty.value, (newIsEmpty) => {
  if (newIsEmpty) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
})


// 获取计划类型样式类
const getPlanTypeClass = (type: string) => {
  switch (type) {
    case '增持':
      return 'increase-type'
    case '减持':
      return 'decrease-type'
    default:
      return 'neutral-type'
  }
}

// 获取计划类型图标
const getPlanTypeIcon = (type: string) => {
  switch (type) {
    case '增持':
      return ArrowUp
    case '减持':
      return ArrowDown
    default:
      return Minus
  }
}

// 获取计划状态标签样式
const getPlanStatusTag = (status: string) => {
  switch (status) {
    case '已完成':
      return 'success'
    case '进行中':
      return 'warning'
    case '未开始':
      return 'info'
    case '已取消':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取执行进度
const getExecutionProgress = (ratio: string): number => {
  const match = ratio.match(/(\d+(?:\.\d+)?)/)
  if (match) {
    return Math.min(parseFloat(match[1]), 100)
  }
  return 0
}

// 获取进度条颜色
const getProgressColor = (type: string) => {
  switch (type) {
    case '增持':
      return '#67c23a'
    case '减持':
      return '#f56c6c'
    default:
      return '#409eff'
  }
}

// 组件挂载时获取数据
onMounted(() => {
  // 数据获取由composable自动处理
})
</script>

<style scoped>
.shareholder-plans {
  background: #ffffff;
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 20px;
}

.shareholder-plans::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.9);
  background: rgba(250, 252, 255, 0.7);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: rgba(240, 247, 255, 0.9);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-icon {
  font-size: 24px;
  color: #409eff;
  background: linear-gradient(135deg, rgba(64, 158, 255, 0.15), rgba(54, 217, 255, 0.15));
  border-radius: 12px;
  padding: 12px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.2);
  transition: all 0.3s ease;
}

.header-icon:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
}

.header-title {
  font-size: 22px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #2c3e50, #409eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 18px;
  color: #909399;
  transition: transform 0.2s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.loading-container,
.error-container,
.empty-container {
  padding: 20px;
}

.error-message {
  color: #f56c6c;
  margin-bottom: 12px;
}

.data-container {
  padding: 16px;
}

.plans-list {
  margin-bottom: 20px;
}

.plan-card {
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
  margin-bottom: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.plan-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #e9ecef;
  border-bottom: 1px solid #dee2e6;
}

.plan-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.plan-icon {
  font-size: 16px;
}

.plan-icon.increase-type {
  color: #67c23a;
}

.plan-icon.decrease-type {
  color: #f56c6c;
}

.plan-icon.neutral-type {
  color: #909399;
}

.plan-type {
  font-weight: 600;
  color: #495057;
}

.status-tag {
  margin-left: 8px;
}

.plan-date {
  font-size: 12px;
  color: #6c757d;
}

.plan-content {
  padding: 16px;
}

.plan-info {
  margin-bottom: 16px;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  font-weight: 500;
  color: #6c757d;
  min-width: 80px;
  margin-right: 8px;
}

.info-value {
  color: #212529;
  font-weight: 500;
}

.info-value.highlight {
  color: #667eea;
  font-weight: 600;
}

.plan-description {
  margin-bottom: 16px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.description-label {
  font-weight: 600;
  color: #495057;
  margin-bottom: 8px;
}

.description-content {
  color: #6c757d;
  line-height: 1.6;
  font-size: 14px;
}

.execution-info {
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.execution-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.execution-icon {
  margin-right: 8px;
  color: #67c23a;
  font-size: 16px;
}

.execution-title {
  font-weight: 600;
  color: #495057;
}

.execution-details {
  margin-left: 24px;
}

.execution-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.execution-row:last-child {
  margin-bottom: 0;
}

.execution-label {
  font-weight: 500;
  color: #6c757d;
  min-width: 100px;
  margin-right: 8px;
}

.execution-value {
  color: #212529;
  font-weight: 500;
}

.statistics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.stat-label {
  font-size: 12px;
  color: #6c757d;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #212529;
}

.stat-value.increase {
  color: #67c23a;
}

.stat-value.decrease {
  color: #f56c6c;
}

.stat-value.completed {
  color: #409eff;
}

.update-info {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #28a745;
}

.update-label {
  font-weight: 500;
  color: #6c757d;
  margin-right: 8px;
}

.update-value {
  color: #495057;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .statistics {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  
  .section-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .plan-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .execution-details {
    margin-left: 0;
  }
}
</style>
