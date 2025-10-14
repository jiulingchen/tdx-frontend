<template>
  <el-card class="dividends-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span class="card-title">分红</span>
        <el-tag type="info" size="small">{{ dividendHistory?.length || 0 }} 次分红</el-tag>
      </div>
    </template>
    
    <div class="dividends-content">
      <!-- 分红概述 -->
      <div v-if="dividendSummary" class="summary-section">
        <p class="summary-text">{{ dividendSummary }}</p>
      </div>
      
      <!-- 分红历史表格 -->
      <div class="dividends-table">
        <el-table 
          :data="processedData" 
          stripe 
          border
          :max-height="400"
          empty-text="暂无分红记录"
        >
          <!-- 分红年度 -->
          <el-table-column label="分红年度" width="110" align="center">
            <template #default="{ row }">
              <div class="year-cell">
                <div class="year-main">{{ row.formattedYear }}</div>
                <div class="year-period">{{ row.yearPeriod }}</div>
              </div>
            </template>
          </el-table-column>
          
          <!-- 分红方案 -->
          <el-table-column label="分红方案" min-width="250">
            <template #default="{ row }">
              <div class="plan-content">
                <div class="plan-main">
                  <el-tag 
                    :type="row.planType" 
                    size="small" 
                    class="plan-tag"
                  >
                    {{ row.mainPlan }}
                  </el-tag>
                </div>
                <div v-if="row.hasStatus" class="plan-status">
                  <el-tag :type="getStatusType(row.status)" size="small">
                    {{ row.status }}
                  </el-tag>
                </div>
                <div v-if="row.hasAdditional" class="plan-additional">
                  <el-icon><InfoFilled /></el-icon>
                  <span>含详细时间安排</span>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <!-- 财务指标 -->
          <el-table-column label="财务指标" width="180">
            <template #default="{ row }">
              <div class="metrics-content">
                <div class="metric-row">
                  <span class="metric-label">ROE:</span>
                  <span class="metric-value" :class="row.metricClasses.roe">{{ row.roe }}</span>
                </div>
                <div class="metric-row">
                  <span class="metric-label">EPS:</span>
                  <span class="metric-value">{{ row.eps }}元</span>
                </div>
                <div class="metric-row">
                  <span class="metric-label">支付率:</span>
                  <span class="metric-value" :class="row.metricClasses.payoutRatio">
                    {{ row.dividendPayoutRatio }}
                  </span>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <!-- 重要日期 -->
          <el-table-column label="重要日期" width="180">
            <template #default="{ row }">
              <div class="dates-content">
                <div v-for="(date, index) in row.formattedDates" :key="index" class="date-row">
                  <span class="date-type">{{ date.type }}</span>
                  <span class="date-value">{{ date.value }}</span>
                </div>
                <div v-if="!row.formattedDates || row.formattedDates.length === 0" class="no-dates">
                  <span class="no-dates-text">暂无日期</span>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <!-- 操作 -->
          <el-table-column label="操作" width="100" align="center">
            <template #default="{ row }">
              <div class="action-buttons">
                <el-button 
                  type="primary" 
                  size="small" 
                  @click="showDetails(row)"
                  :icon="View"
                >
                  详情
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页组件 -->
        <div v-if="totalPages > 1" class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="dividendHistory?.length || 0"
            :page-sizes="[5, 10, 20, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            small
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
    
    <!-- 详情对话框 -->
    <el-dialog 
      v-model="detailsVisible" 
      title="分红详情" 
      width="800px"
      :close-on-click-modal="false"
      :modal="true"
      :append-to-body="true"
      class="dividend-details-dialog"
    >
      <div v-if="selectedRecord" class="details-content">
        <!-- 分红方案和财务指标并排显示 -->
        <div class="details-row">
          <div class="detail-section plan-section">
            <h4>分红方案</h4>
            <div class="plan-detail">
              <div class="plan-main-info">
                <el-tag 
                  :type="getPlanType(selectedRecord.dividendPlan)" 
                  size="large" 
                  class="plan-main-tag"
                >
                  {{ extractMainPlan(selectedRecord.dividendPlan) }}
                </el-tag>
                <div v-if="selectedRecord.status" class="plan-status-info">
                  <el-tag :type="getStatusType(selectedRecord.status)" size="small">
                    {{ selectedRecord.status }}
                  </el-tag>
                </div>
              </div>
              
              <div v-if="hasDetailedInfo(selectedRecord.dividendPlan)" class="plan-details">
                <div class="plan-detail-item" v-for="(item, index) in parsePlanDetails(selectedRecord.dividendPlan)" :key="index">
                  <span class="detail-label">{{ item.label }}:</span>
                  <span class="detail-value">{{ item.value }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="detail-section metrics-section">
            <h4>财务指标</h4>
            <div class="metrics-grid">
              <div class="metric-item">
                <span class="metric-label">净资产收益率:</span>
                <span class="metric-value" :class="getMetricClass(selectedRecord.roe)">{{ selectedRecord.roe }}</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">每股收益:</span>
                <span class="metric-value">{{ selectedRecord.eps }} 元</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">股利支付率:</span>
                <span class="metric-value" :class="getPayoutRatioClass(selectedRecord.dividendPayoutRatio)">
                  {{ selectedRecord.dividendPayoutRatio }}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 时间安排和备注信息并排显示 -->
        <div class="details-row">
          <div class="detail-section timeline-section">
            <h4>时间安排</h4>
            <div class="timeline">
              <div v-if="selectedRecord.announcementDate" class="timeline-item">
                <el-icon class="timeline-icon"><Calendar /></el-icon>
                <div class="timeline-content">
                  <span class="timeline-label">实施公告日</span>
                  <span class="timeline-value">{{ formatFullDate(selectedRecord.announcementDate) }}</span>
                </div>
              </div>
              <div v-if="selectedRecord.registrationDate" class="timeline-item">
                <el-icon class="timeline-icon"><Calendar /></el-icon>
                <div class="timeline-content">
                  <span class="timeline-label">股权登记日</span>
                  <span class="timeline-value">{{ formatFullDate(selectedRecord.registrationDate) }}</span>
                </div>
              </div>
              <div v-if="selectedRecord.exDividendDate" class="timeline-item">
                <el-icon class="timeline-icon"><Clock /></el-icon>
                <div class="timeline-content">
                  <span class="timeline-label">除权除息日</span>
                  <span class="timeline-value">{{ formatFullDate(selectedRecord.exDividendDate) }}</span>
                </div>
              </div>
              <div v-if="selectedRecord.paymentDate" class="timeline-item">
                <el-icon class="timeline-icon"><Money /></el-icon>
                <div class="timeline-content">
                  <span class="timeline-label">红利发放日</span>
                  <span class="timeline-value">{{ formatFullDate(selectedRecord.paymentDate) }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div v-if="selectedRecord.remarks" class="detail-section remarks-section">
            <h4>备注信息</h4>
            <div class="remarks-content">
              <div class="remarks-text" v-html="formatRemarksWithLines(selectedRecord.remarks)"></div>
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
import { ref, computed, watch, nextTick, defineAsyncComponent } from 'vue'
import { InfoFilled, Calendar, Clock, Money, View, Document, ArrowUp, ArrowDown, CopyDocument, More } from '@element-plus/icons-vue'
import type { DividendRecord } from '@/modules/market/parsers/dividendsSplitsParser'

// 异步加载子组件，减少初始加载时间
const BonusHistory = defineAsyncComponent(() => import('./BonusHistory.vue'))
const RightsIssueHistory = defineAsyncComponent(() => import('./RightsIssueHistory.vue'))

// Props
interface Props {
  dividendHistory?: DividendRecord[]
  dividendSummary?: string
}

const props = withDefaults(defineProps<Props>(), {
  dividendHistory: () => [],
  dividendSummary: ''
})

// 响应式数据
const detailsVisible = ref(false)
const selectedRecord = ref<DividendRecord | null>(null)

// 性能优化：分页和虚拟滚动
const pageSize = ref(10)
const currentPage = ref(1)

// 计算分页后的数据
const paginatedData = computed(() => {
  if (!props.dividendHistory) return []
  
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.dividendHistory.slice(start, end)
})

// 计算总页数
const totalPages = computed(() => {
  if (!props.dividendHistory) return 0
  return Math.ceil(props.dividendHistory.length / pageSize.value)
})

// 性能优化：缓存计算结果
const processedData = computed(() => {
  return paginatedData.value.map(record => ({
    ...record,
    formattedYear: formatYear(record.year),
    yearPeriod: getYearPeriod(record.year),
    planType: getPlanType(record.dividendPlan),
    mainPlan: extractMainPlan(record.dividendPlan),
    hasStatus: record.status && !isStatusInPlan(record.dividendPlan, record.status),
    hasAdditional: hasAdditionalInfo(record.dividendPlan),
    formattedDates: formatImportantDates(record),
    metricClasses: {
      roe: getMetricClass(record.roe),
      eps: getMetricClass(record.eps),
      payoutRatio: getPayoutRatioClass(record.dividendPayoutRatio)
    }
  }))
})
// 分页处理函数
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 格式化重要日期
const formatImportantDates = (record: DividendRecord) => {
  const dates = []
  
  if (record.registrationDate) {
    dates.push({ type: '登记日', value: formatDate(record.registrationDate) })
  }
  if (record.exDividendDate) {
    dates.push({ type: '除权日', value: formatDate(record.exDividendDate) })
  }
  if (record.paymentDate) {
    dates.push({ type: '发放日', value: formatDate(record.paymentDate) })
  }
  
  return dates
}

// 格式化年份显示
const formatYear = (year: string): string => {
  if (!year) return ''
  return year.split('-')[0] // 只显示年份
}

// 获取年份期间
const getYearPeriod = (year: string): string => {
  if (!year) return ''
  const month = year.split('-')[1]
  return month === '06' ? '中期' : '年度'
}

// 获取分红方案类型
const getPlanType = (plan: string): string => {
  if (!plan) return 'info'
  if (plan.includes('送') && plan.includes('转')) return 'success'
  if (plan.includes('送')) return 'warning'
  if (plan.includes('转')) return 'info'
  if (plan.includes('派')) return 'primary'
  return 'info'
}

// 检查状态是否已经在分红方案中显示
const isStatusInPlan = (plan: string, status: string): boolean => {
  if (!plan || !status) return false
  
  // 检查分红方案中是否已经包含了状态信息
  const statusKeywords = ['进展说明:', '是否分配:', '决案', '实施', '预案']
  
  for (const keyword of statusKeywords) {
    if (plan.includes(keyword) && plan.includes(status)) {
      return true
    }
  }
  
  return false
}

// 检查是否有额外信息
const hasAdditionalInfo = (plan: string): boolean => {
  if (!plan) return false
  return plan.includes('股权登记日') || plan.includes('实施公告日') || plan.includes('除权除息日')
}

// 获取指标样式类
const getMetricClass = (value: string): string => {
  if (!value) return ''
  const num = parseFloat(value.replace('%', ''))
  if (isNaN(num)) return ''
  if (num >= 15) return 'metric-high'
  if (num >= 10) return 'metric-medium'
  return 'metric-low'
}

// 获取支付率样式类
const getPayoutRatioClass = (value: string): string => {
  if (!value || value === '-') return 'metric-na'
  const num = parseFloat(value.replace('%', ''))
  if (isNaN(num)) return 'metric-na'
  if (num >= 30) return 'metric-high'
  if (num >= 20) return 'metric-medium'
  return 'metric-low'
}

// 格式化日期
const formatDate = (date: string): string => {
  if (!date) return ''
  
  // 如果日期格式是 YYYY-MM-DD，转换为更友好的格式
  if (date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const [year, month, day] = date.split('-')
    return `${month}-${day}`
  }
  
  // 如果包含中文日期格式，提取数字部分
  const chineseDateMatch = date.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/)
  if (chineseDateMatch) {
    const [, year, month, day] = chineseDateMatch
    return `${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }
  
  // 如果包含其他格式，尝试提取月日
  const monthDayMatch = date.match(/(\d{1,2})月(\d{1,2})日/)
  if (monthDayMatch) {
    const [, month, day] = monthDayMatch
    return `${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }
  
  return date
}

// 提取主要分红方案
const extractMainPlan = (plan: string): string => {
  if (!plan) return ''
  
  // 提取类似 "10派2.36元(含税)" 这样的主要方案
  const mainPlanMatch = plan.match(/(\d+派[\d.]+元\(含税\))/)
  if (mainPlanMatch) {
    return mainPlanMatch[1]
  }
  
  // 提取送转股方案
  const bonusMatch = plan.match(/(\d+送[\d]+股)/)
  if (bonusMatch) {
    return bonusMatch[1]
  }
  
  const transferMatch = plan.match(/(\d+转[\d]+股)/)
  if (transferMatch) {
    return transferMatch[1]
  }
  
  // 提取组合方案（送转股+派现）
  const combinedMatch = plan.match(/(\d+送[\d]+股\s+\d+派[\d.]+元\(含税\))/)
  if (combinedMatch) {
    return combinedMatch[1]
  }
  
  const combinedMatch2 = plan.match(/(\d+转[\d]+股\s+\d+派[\d.]+元\(含税\))/)
  if (combinedMatch2) {
    return combinedMatch2[1]
  }
  
  // 检查是否是不分配的情况
  if (plan.includes('不分配')) {
    return '不分配'
  }
  
  // 如果没有找到标准格式，返回前30个字符，但排除状态信息
  let cleanPlan = plan
  // 移除状态相关的文字
  cleanPlan = cleanPlan.replace(/进展说明:[^，。]+/g, '')
  cleanPlan = cleanPlan.replace(/是否分配:[^，。]+/g, '')
  cleanPlan = cleanPlan.trim()
  
  return cleanPlan.length > 30 ? cleanPlan.substring(0, 30) + '...' : cleanPlan
}

// 获取状态类型
const getStatusType = (status: string): string => {
  if (!status) return 'info'
  if (status.includes('实施')) return 'success'
  if (status.includes('决案')) return 'warning'
  if (status.includes('预案')) return 'info'
  return 'info'
}

// 检查是否有详细信息
const hasDetailedInfo = (plan: string): boolean => {
  if (!plan) return false
  return plan.includes('股权登记日') || plan.includes('实施公告日') || plan.includes('除权除息日') || 
         plan.includes('红利发放日') || plan.includes('预案公布日') || plan.includes('股东大会')
}

// 解析分红方案详细信息
const parsePlanDetails = (plan: string): Array<{label: string, value: string}> => {
  if (!plan) return []
  
  const details: Array<{label: string, value: string}> = []
  
  // 提取各种日期信息
  const patterns = [
    { key: '股权登记日', regex: /股权登记日:([^｜\n]+)/ },
    { key: '实施公告日', regex: /实施公告日:([^｜\n]+)/ },
    { key: '除权除息日', regex: /除权除息日:([^｜\n]+)/ },
    { key: '红利发放日', regex: /红利发放日:([^｜\n]+)/ },
    { key: '预案公布日', regex: /预案公布日:([^｜\n]+)/ },
    { key: '股东大会审议日', regex: /股东大会审议日:([^｜\n]+)/ },
    { key: '股东大会决议公告日', regex: /股东大会决议公告日:([^｜\n]+)/ },
    { key: '送转股上市日', regex: /送转股上市日:([^｜\n]+)/ }
  ]
  
  patterns.forEach(pattern => {
    const match = plan.match(pattern.regex)
    if (match) {
      details.push({
        label: pattern.key,
        value: match[1].trim()
      })
    }
  })
  
  return details
}

// 格式化完整日期
const formatFullDate = (date: string): string => {
  if (!date) return ''
  
  // 如果已经是完整格式，直接返回
  if (date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return date
  }
  
  // 如果是MM-DD格式，补充年份（假设是当前年份）
  if (date.match(/^\d{2}-\d{2}$/)) {
    const currentYear = new Date().getFullYear()
    return `${currentYear}-${date}`
  }
  
  return date
}

// 提取日期数量
const extractDateCount = (content: string): string => {
  const dateMatches = content.match(/\d{4}-\d{1,2}-\d{1,2}|\d{4}年\d{1,2}月\d{1,2}日/g)
  return dateMatches ? `${dateMatches.length}个日期` : '1个日期'
}

// 提取金额数量
const extractAmountCount = (content: string): string => {
  const amountMatches = content.match(/[\d.]+亿元|[\d.]+元|[\d.]+%/g)
  return amountMatches ? `${amountMatches.length}个金额` : '1个金额'
}

// 提取重要信息类型
const extractHighlightType = (content: string): string => {
  if (content.includes('公告')) return '公告'
  if (content.includes('董事会')) return '董事会'
  if (content.includes('股东大会')) return '股东大会'
  if (content.includes('决议')) return '决议'
  if (content.includes('实施')) return '实施'
  if (content.includes('发放')) return '发放'
  return '重要'
}

// 切换备注展开状态
const toggleRemarksExpanded = () => {
  remarksExpanded.value = !remarksExpanded.value
}

// 复制备注内容
const copyRemarks = async () => {
  if (!selectedRecord.value?.remarks) return
  
  try {
    await navigator.clipboard.writeText(selectedRecord.value.remarks)
    // 这里可以添加成功提示
  } catch (err) {
    console.error('复制失败:', err)
  }
}

// 格式化备注信息中的竖线符号
const formatRemarksWithLines = (remarks: string): string => {
  if (!remarks) return ''
  
  return remarks
    // 移除竖线符号
    .replace(/｜/g, '')
    // 移除多余的空格和换行
    .replace(/\s+/g, ' ')
    // 移除多余的空行
    .replace(/\n\s*\n/g, '\n')
    // 处理换行，让内容更易读
    .replace(/\n/g, '<br>')
    // 高亮重要信息
    .replace(/(\d{4}-\d{1,2}-\d{1,2}|\d{4}年\d{1,2}月\d{1,2}日)/g, '<span class="date-highlight">$1</span>')
    // 高亮金额信息
    .replace(/([\d.]+亿元|[\d.]+元|[\d.]+%)/g, '<span class="amount-highlight">$1</span>')
    // 高亮关键词
    .replace(/(公告|董事会|股东大会|决议|实施|发放|登记|除息|派息)/g, '<span class="keyword-highlight">$1</span>')
    // 清理首尾空格
    .trim()
}

// 格式化备注信息
const formatRemarks = (remarks: string): Array<{type: string, content: string}> => {
  if (!remarks) return []
  
  const paragraphs: Array<{type: string, content: string}> = []
  
  // 按句号分割段落
  const sentences = remarks.split(/[。；]/).filter(s => s.trim())
  
  for (const sentence of sentences) {
    const trimmed = sentence.trim()
    if (!trimmed) continue
    
    // 检测日期信息
    if (trimmed.match(/\d{4}-\d{1,2}-\d{1,2}/) || trimmed.match(/\d{4}年\d{1,2}月\d{1,2}日/)) {
      paragraphs.push({
        type: 'date',
        content: trimmed
      })
    }
    // 检测金额信息
    else if (trimmed.match(/[\d.]+亿元/) || trimmed.match(/[\d.]+元/) || trimmed.match(/[\d.]+%/) || trimmed.match(/票面股息率/)) {
      paragraphs.push({
        type: 'amount',
        content: trimmed
      })
    }
    // 检测重要信息（包含关键词）
    else if (trimmed.match(/公告|董事会|股东大会|决议|实施|发放|登记|除息|派息/)) {
      paragraphs.push({
        type: 'highlight',
        content: trimmed
      })
    }
    // 普通文本
    else {
      paragraphs.push({
        type: 'normal',
        content: trimmed
      })
    }
  }
  
  return paragraphs
}

// 显示详情
const showDetails = (record: DividendRecord) => {
  selectedRecord.value = record
  detailsVisible.value = true
}
</script>

<style scoped>
.dividends-card {
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.dividends-content {
  padding: 0;
}

.summary-section {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
  margin-bottom: 16px;
  border-left: 4px solid #409eff;
}

.summary-text {
  margin: 0;
  color: #606266;
  font-size: 14px;
  line-height: 1.5;
  font-weight: 500;
}

.dividends-table {
  padding: 0 16px 16px;
}

/* 年份单元格样式 */
.year-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.year-main {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.year-period {
  font-size: 11px;
  color: #909399;
  background: #f0f2f5;
  padding: 1px 6px;
  border-radius: 10px;
}

/* 分红方案样式 */
.plan-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.plan-main {
  display: flex;
  justify-content: flex-start;
}

.plan-tag {
  font-weight: 600;
  font-size: 12px;
}

.plan-status {
  display: flex;
  justify-content: flex-start;
}

.plan-additional {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #909399;
}

/* 财务指标样式 */
.metrics-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.metric-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 0;
  font-size: 12px;
}

.metric-label {
  color: #909399;
  font-weight: 500;
}

.metric-value {
  font-weight: 600;
  font-size: 12px;
}

.metric-high {
  color: #67c23a;
}

.metric-medium {
  color: #e6a23c;
}

.metric-low {
  color: #f56c6c;
}

.metric-na {
  color: #c0c4cc;
}

/* 日期样式 */
.dates-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 2px 0;
}

.date-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 3px 0;
  font-size: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.date-row:last-child {
  border-bottom: none;
}

.date-type {
  color: #909399;
  font-weight: 500;
  font-size: 11px;
  min-width: 40px;
}

.date-value {
  color: #303133;
  font-weight: 600;
  font-size: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.no-dates {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 0;
  color: #c0c4cc;
  font-size: 12px;
  font-style: italic;
}

.no-dates-text {
  color: #c0c4cc;
}

/* 操作按钮样式 */
.action-buttons {
  display: flex;
  justify-content: center;
}

/* 详情对话框样式 */
.dividend-details-dialog {
  max-height: 80vh;
}

.dividend-details-dialog .el-dialog {
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.dividend-details-dialog .el-dialog__body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}

.details-content {
  padding: 0;
}

.details-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.details-row:last-child {
  margin-bottom: 0;
}

.detail-section {
  margin-bottom: 0;
}

.detail-section h4 {
  margin: 0 0 12px 0;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
  border-bottom: 1px solid #409eff;
  padding-bottom: 4px;
}

/* 分红方案区域 */
.plan-section {
  min-height: 120px;
}

/* 财务指标区域 */
.metrics-section {
  min-height: 120px;
}

.metrics-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.metric-label {
  color: #909399;
  font-size: 12px;
  font-weight: 500;
}

.metric-value {
  color: #303133;
  font-weight: 600;
  font-size: 13px;
}

/* 时间安排区域 */
.timeline-section {
  min-height: 120px;
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.timeline-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.timeline-icon {
  color: #409eff;
  font-size: 14px;
  flex-shrink: 0;
}

.timeline-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.timeline-label {
  color: #909399;
  font-size: 11px;
  font-weight: 500;
}

.timeline-value {
  color: #303133;
  font-weight: 600;
  font-size: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

/* 备注信息区域 */
.remarks-section {
  min-height: 120px;
}

.remarks-content {
  background: #f8f9fa;
  border-radius: 6px;
  padding: 12px;
  border: 1px solid #e4e7ed;
  max-height: 200px;
  overflow-y: auto;
}

.remarks-text {
  color: #606266;
  font-size: 13px;
  line-height: 1.6;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  white-space: pre-wrap;
  word-break: break-word;
  text-align: left;
}

/* 分红方案详情样式 */
.plan-detail {
  background: #f8f9fa;
  border-radius: 6px;
  padding: 12px;
  border: 1px solid #e4e7ed;
}

.plan-main-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.plan-main-tag {
  font-size: 14px;
  font-weight: 600;
  padding: 6px 12px;
}

.plan-status-info {
  display: flex;
  align-items: center;
}

.plan-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.plan-detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 8px;
  background: #ffffff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
  font-size: 12px;
}

.detail-label {
  color: #909399;
  font-weight: 500;
}

.detail-value {
  color: #303133;
  font-weight: 600;
}

/* 分页样式 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 16px;
  padding: 12px 0;
  border-top: 1px solid #e4e7ed;
}

.pagination-container .el-pagination {
  --el-pagination-font-size: 12px;
}

.pagination-container .el-pagination .el-pager li {
  min-width: 24px;
  height: 24px;
  line-height: 24px;
  font-size: 12px;
}

.pagination-container .el-pagination .btn-prev,
.pagination-container .el-pagination .btn-next {
  width: 24px;
  height: 24px;
  font-size: 12px;
}

</style>