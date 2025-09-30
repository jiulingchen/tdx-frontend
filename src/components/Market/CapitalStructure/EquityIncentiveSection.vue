<template>
  <div class="equity-incentive-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><Star /></el-icon>
        <div class="header-content">
          <h3 class="header-title">股权激励</h3>
          <span class="header-subtitle">Equity Incentive</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div class="section-content" v-show="!isCollapsed">
      <el-skeleton v-if="loading" :rows="3" animated />
      <el-empty v-else-if="!data || !data.plans || data.plans.length === 0" description="暂无股权激励数据" />
      
      <!-- 多个复杂表格显示 -->
      <div v-else-if="data && data.plans && data.plans.length > 0" class="complex-tables-container">
        <div 
          v-for="(plan, planIndex) in data.plans" 
          :key="`complex-plan-${planIndex}-${plan.planName || 'unknown'}`" 
          class="complex-plan-section"
        >
          <!-- 方案标题 -->
          <div class="plan-title-header">
            <h3 class="plan-main-title">{{ plan.planName || `激励方案 ${planIndex + 1}` }}</h3>
            <div class="plan-type-badge">{{ plan.planType || '股权激励' }}</div>
          </div>

          <!-- 方案基本信息表格 -->
          <div class="plan-info-table-container">
            <h4 class="table-section-title">方案基本信息</h4>
            
            <!-- 发生日期和最新公告日期 -->
            <div class="info-row">
              <div class="info-item">
                <span class="info-label">发生日期</span>
                <span class="info-value">{{ plan.eventDate || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">最新公告日期</span>
                <span class="info-value">{{ plan.latestAnnouncementDate || '-' }}</span>
              </div>
            </div>
            
            <!-- 事件进程和激励模式 -->
            <div class="info-row">
              <div class="info-item">
                <span class="info-label">事件进程</span>
                <span class="info-value">{{ plan.eventProcess || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">激励模式</span>
                <span class="info-value">{{ plan.planType || '-' }}</span>
              </div>
            </div>
            
            <!-- 股票来源和有效期(年) -->
            <div class="info-row">
              <div class="info-item">
                <span class="info-label">股票来源</span>
                <span class="info-value">{{ plan.stockSource || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">有效期(年)</span>
                <span class="info-value">{{ plan.validityPeriod || '-' }}</span>
              </div>
            </div>
            
            <!-- 有效期起始日和有效期截止日 -->
            <div class="info-row">
              <div class="info-item">
                <span class="info-label">有效期起始日</span>
                <span class="info-value">{{ plan.validityStartDate || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">有效期截止日</span>
                <span class="info-value">{{ plan.validityEndDate || '-' }}</span>
              </div>
            </div>
          </div>

          <!-- 方案详细信息 -->
          <div class="plan-details-container">
            <h4 class="table-section-title">方案详细信息</h4>
            
            <!-- 方案说明 -->
            <div v-if="plan.planDescription" class="detail-section plan-description-section">
              <div class="detail-label">
                <i class="el-icon-document"></i>
                方案说明
              </div>
              <div class="detail-content plan-description-content">
                <div class="description-text">{{ getTruncatedDescription(plan.planDescription, planIndex) }}</div>
                <div v-if="plan.planDescription.length > 200" class="description-actions">
                  <el-button 
                    type="text" 
                    size="small" 
                    @click="toggleDescription(planIndex)"
                    class="toggle-btn"
                  >
                    {{ expandedDescriptions[planIndex] ? '收起' : '展开' }}
                    <i :class="expandedDescriptions[planIndex] ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
                  </el-button>
                </div>
              </div>
            </div>
            
            <!-- 价格确定方法 -->
            <div v-if="plan.priceDeterminationMethod" class="detail-section">
              <div class="detail-label">价格确定方法</div>
              <div class="detail-content">{{ plan.priceDeterminationMethod }}</div>
            </div>
            
            <!-- 行权条件说明 -->
            <div v-if="plan.exerciseConditionDescription" class="detail-section">
              <div class="detail-label">行权条件说明</div>
              <div class="detail-content">{{ plan.exerciseConditionDescription }}</div>
            </div>
            
            <!-- 进展说明 -->
            <div v-if="plan.progressDescription" class="detail-section">
              <div class="detail-label">进展说明</div>
              <div class="detail-content">{{ plan.progressDescription }}</div>
            </div>
          </div>

          <!-- 基本信息统计 -->
          <div class="basic-stats-container">
            <h4 class="table-section-title">统计信息</h4>
            <div class="basic-stats">
              <div class="stats-row">
                <div class="stat-item">
                  <span class="stat-label">方案状态</span>
                  <span class="stat-value">已制定</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">方案类型</span>
                  <span class="stat-value">{{ plan.planType || '股权激励' }}</span>
                </div>
              </div>
              <div class="stats-row">
                <div class="stat-item">
                  <span class="stat-label">总股数</span>
                  <span class="stat-value">{{ plan.totalShares || '待定' }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">占总股本</span>
                  <span class="stat-value">{{ plan.totalRatio || '待定' }}</span>
                </div>
              </div>
              <div class="stats-row">
                <div class="stat-item">
                  <span class="stat-label">授予日期</span>
                  <span class="stat-value">{{ plan.grantDate || '待定' }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">行权价格</span>
                  <span class="stat-value">{{ plan.exercisePrice || '待定' }}</span>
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
import { Star, ArrowDown } from '@element-plus/icons-vue'
import { ref, computed, watch } from 'vue'

const props = defineProps<{
  data?: {
    plans: Array<{
      planName: string
      planType: string
      totalShares: string
      totalRatio: string
      grantDate: string
      exercisePrice: string
      eventDate: string
      latestAnnouncementDate: string
      eventProcess: string
      stockSource: string
      validityPeriod: string
      validityStartDate: string
      validityEndDate: string
      planDescription: string
      priceDeterminationMethod: string
      exerciseConditionDescription: string
      progressDescription: string
    }>
  } | null
  loading?: boolean
}>()

// 展开/收起状态管理
const expandedDescriptions = ref<{ [key: number]: boolean }>({})

// 折叠状态 - 初始时根据数据状态决定是否折叠
const isCollapsed = ref(!props.data || !props.data.plans || props.data.plans.length === 0)

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化，当没有数据时默认折叠
watch(() => props.data, (newData) => {
  if (!newData || !newData.plans || newData.plans.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { deep: true })


// 切换描述展开/收起状态
const toggleDescription = (planIndex: number) => {
  expandedDescriptions.value[planIndex] = !expandedDescriptions.value[planIndex]
}

// 获取截断的描述文本
const getTruncatedDescription = (description: string, planIndex: number) => {
  if (!expandedDescriptions.value[planIndex] && description.length > 200) {
    return description.substring(0, 200) + '...'
  }
  return description
}
</script>

<style scoped>
.equity-incentive-section {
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

.equity-incentive-section::before {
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

.section-content {
  padding: 24px;
}

/* 复杂表格容器样式 */
.complex-tables-container {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* 每个复杂方案区域 */
.complex-plan-section {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  border: 1px solid #e5e7eb;
  position: relative;
}

.complex-plan-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: linear-gradient(90deg, #409eff, #1a7f37, #6b7280, #f59e0b);
}

/* 方案标题头部 */
.plan-title-header {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  padding: 24px 32px;
  border-bottom: 2px solid #dee2e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.plan-main-title {
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
  margin: 0;
  background: linear-gradient(90deg, #2c3e50, #409eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.plan-type-badge {
  background: linear-gradient(135deg, #409eff, #1a7f37);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

/* 表格区域标题 */
.table-section-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 16px 0;
  padding: 20px 32px 0 32px;
  background: linear-gradient(90deg, #2c3e50, #409eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 方案信息表格容器 */
.plan-info-table-container {
  padding: 0 32px 20px 32px;
}

.info-row {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
  padding: 16px 20px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.info-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-label {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  color: #6c757d;
  font-weight: 600;
  padding: 8px 12px;
  border-radius: 6px;
  min-width: 80px;
  text-align: center;
  font-size: 13px;
}

.info-value {
  color: #2c3e50;
  font-weight: 500;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  background: #ffffff;
  padding: 8px 12px;
  border-radius: 6px;
  flex: 1;
  border: 1px solid #e5e7eb;
  font-size: 13px;
}

/* 基本信息统计容器 */
.basic-stats-container {
  padding: 0 32px 32px 32px;
}

.basic-stats {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e5e7eb;
}

.stats-row {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
}

.stats-row:last-child {
  margin-bottom: 0;
}

.basic-stats .stat-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.basic-stats .stat-label {
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  color: #1976d2;
  font-weight: 600;
  padding: 8px 12px;
  border-radius: 6px;
  min-width: 80px;
  text-align: center;
  font-size: 13px;
}

.basic-stats .stat-value {
  color: #2c3e50;
  font-weight: 500;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  background: #ffffff;
  padding: 8px 12px;
  border-radius: 6px;
  flex: 1;
  border: 1px solid #e5e7eb;
  font-size: 13px;
}

/* 方案详细信息样式 */
.plan-details-container {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e8f4fd;
}

.detail-section {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.detail-section:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.detail-label {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
}

.detail-label::before {
  content: '';
  width: 4px;
  height: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
  margin-right: 8px;
}

.detail-content {
  font-size: 13px;
  line-height: 1.6;
  color: #5a6c7d;
  background: #f8f9fa;
  padding: 12px 16px;
  border-radius: 8px;
  border-left: 3px solid #e3f2fd;
  word-wrap: break-word;
  white-space: pre-wrap;
}

/* 方案说明特殊样式 */
.plan-description-section .detail-label {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 10px 16px;
  border-radius: 8px;
  margin-bottom: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.plan-description-section .detail-label::before {
  display: none;
}

.plan-description-section .detail-label i {
  font-size: 16px;
}

.plan-description-content {
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f2ff 100%);
  border: 1px solid #e8ecff;
  border-left: 4px solid #667eea;
  padding: 16px 20px;
  border-radius: 10px;
  position: relative;
  box-shadow: 0 2px 12px rgba(102, 126, 234, 0.1);
}

.description-text {
  font-size: 14px;
  line-height: 1.8;
  color: #2c3e50;
  text-align: justify;
  margin-bottom: 12px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.description-actions {
  display: flex;
  justify-content: center;
  padding-top: 8px;
  border-top: 1px solid #e8ecff;
}

.toggle-btn {
  color: #667eea !important;
  font-weight: 500;
  padding: 4px 12px !important;
  border-radius: 6px;
  transition: all 0.3s ease;
  background: rgba(102, 126, 234, 0.1);
}

.toggle-btn:hover {
  background: rgba(102, 126, 234, 0.2);
  transform: translateY(-1px);
}

.toggle-btn i {
  margin-left: 4px;
  transition: transform 0.3s ease;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 16px 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .header-left {
    gap: 12px;
  }
  
  .header-icon {
    font-size: 20px;
    padding: 10px;
    width: 40px;
    height: 40px;
  }
  
  .header-title {
    font-size: 18px;
  }
  
  .header-subtitle {
    font-size: 12px;
  }
  
  .section-content {
    padding: 16px;
  }
  
  .complex-tables-container {
    gap: 24px;
  }
  
  .plan-title-header {
    padding: 16px 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .plan-main-title {
    font-size: 20px;
  }
  
  .plan-type-badge {
    font-size: 12px;
    padding: 6px 12px;
  }
  
  .table-section-title {
    font-size: 16px;
    padding: 16px 20px 0 20px;
  }
  
  .plan-info-table-container,
  .basic-stats-container {
    padding: 0 20px 16px 20px;
  }
  
  .info-label-cell,
  .info-value-cell,
  .stat-label-cell,
  .stat-value-cell {
    font-size: 12px;
    padding: 8px 12px;
  }
}
</style>