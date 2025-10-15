<template>
  <div class="executive-changes">
    <div class="section-header">
      <h3 class="section-title">高管及相关持股变动</h3>
      <div class="section-actions">
        <el-input
          v-model="searchKeyword"
          size="small"
          placeholder="搜索姓名/职务/原因"
          clearable
          class="toolbar-input"
        />
        <el-select v-model="positionFilter" size="small" placeholder="筛选职务" clearable class="toolbar-select">
          <el-option
            v-for="pos in positionOptions"
            :key="pos"
            :label="pos"
            :value="pos"
          />
        </el-select>
      </div>
    </div>

    <div v-if="!hasAnyData" class="empty-state">
      <el-icon class="empty-icon"><TrendCharts /></el-icon>
      <div class="empty-content">
        <h4>暂无高管持股变动数据</h4>
        <p class="empty-description">该股票近期无高管及相关人员持股变动记录</p>
        <div class="empty-tips">
          <el-tag size="small" type="info">包括董事、监事、高级管理人员的股份变动</el-tag>
        </div>
      </div>
    </div>

    <div v-else class="changes-content">
      <!-- 持股统计概览 -->
      <div class="shares-overview">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card class="overview-card">
              <div class="card-content">
                <div class="card-icon">
                  <el-icon><User /></el-icon>
                </div>
                <div class="card-info">
                  <div class="card-value">{{ overviewCount }}</div>
                  <div class="card-label">{{ overviewCountLabel }}</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="overview-card">
              <div class="card-content">
                <div class="card-icon">
                  <el-icon><Money /></el-icon>
                </div>
                <div class="card-info">
                  <div class="card-value">{{ overviewAmount }}</div>
                  <div class="card-label">{{ overviewAmountLabel }}</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="overview-card">
              <div class="card-content">
                <div class="card-icon">
                  <el-icon><TrendCharts /></el-icon>
                </div>
                <div class="card-info">
                  <div class="card-value">{{ overviewMetric }}</div>
                  <div class="card-label">{{ overviewMetricLabel }}</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="overview-card">
              <div class="card-content">
                <div class="card-icon">
                  <el-icon><Calendar /></el-icon>
                </div>
                <div class="card-info">
                  <div class="card-value">{{ latestDate }}</div>
                  <div class="card-label">{{ latestDateLabel }}</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 详情表格：优先展示"变动记录表"，无表时回退展示"有持股高管表" -->
      <div class="shares-table">
        <template v-if="parsedChanges.length > 0">
          <!-- 过滤工具条与汇总概览 -->
          <div class="table-toolbar">
            <el-radio-group v-model="changeType" size="small">
              <el-radio-button label="all">全部</el-radio-button>
              <el-radio-button label="increase">增持</el-radio-button>
              <el-radio-button label="decrease">减持</el-radio-button>
              <el-radio-button label="nochange">无变动</el-radio-button>
            </el-radio-group>
            
            <div class="toolbar-right">
              <el-select v-model="sortBy" size="small" placeholder="排序方式" style="width: 120px">
                <el-option label="按日期" value="date" />
                <el-option label="按姓名" value="name" />
                <el-option label="按金额" value="amount" />
                <el-option label="按职务" value="position" />
              </el-select>
              <el-button-group size="small">
                <el-button :type="sortOrder === 'desc' ? 'primary' : ''" @click="sortOrder = 'desc'">
                  <el-icon><ArrowDown /></el-icon>
                </el-button>
                <el-button :type="sortOrder === 'asc' ? 'primary' : ''" @click="sortOrder = 'asc'">
                  <el-icon><ArrowUp /></el-icon>
                </el-button>
              </el-button-group>
            </div>
          </div>

          <!-- 变动记录表格 -->
          <el-table
            :data="paginatedChanges"
            stripe
            border
            size="small"
            class="changes-table"
            @row-click="handleRowClick"
            height="400"
            :max-height="400"
          >
            <el-table-column prop="name" label="姓名" width="80" fixed="left" show-overflow-tooltip />
            <el-table-column prop="position" label="职务" width="100" show-overflow-tooltip />
            <el-table-column prop="date" label="变动日期" sortable>
              <template #default="{ row }">
                {{ formatDate(row.date) }}
              </template>
            </el-table-column>
            <el-table-column prop="changeAmount" label="变动数量" width="120" align="right" sortable>
              <template #default="{ row }">
                <span :class="getChangeAmountClass(row.changeAmount)">
                  {{ formatChangeAmount(row.changeAmount) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="变动原因" min-width="200" show-overflow-tooltip />
            <el-table-column prop="sharesAfter" label="变动后持股" width="120" align="right">
              <template #default="{ row }">
                {{ formatShares(row.sharesAfter) }}
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="currentPage"
              :page-size="pageSize"
              :total="sortedChanges.length"
              layout="total, prev, pager, next, sizes"
              :page-sizes="[10, 20, 50, 100]"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, defineAsyncComponent } from 'vue'
import { TrendCharts, User, Money, Calendar, ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import type { ExecutiveGovernanceData } from '@/modules/market/types/executiveGovernanceTypes'

interface Props {
  data?: ExecutiveGovernanceData | null
  rawContent?: string
}

const props = defineProps<Props>()

// 响应式数据
const searchKeyword = ref('')
const positionFilter = ref('')
const changeType = ref('all')
const sortBy = ref('date')
const sortOrder = ref('desc')
const pageSize = ref(20)
const currentPage = ref(1)

// 解析缓存
const parsedChangesCache = new Map<string, any[]>()

// 优化的计算属性 - 使用缓存和更高效的过滤
const parsedChanges = computed(() => {
  if (!props.rawContent) return []
  
  // 使用缓存避免重复解析
  const cacheKey = `changes-${props.rawContent.length}-${props.data?.symbol || ''}`
  if (parsedChangesCache.has(cacheKey)) {
    return parsedChangesCache.get(cacheKey)!
  }
  
  const changes = parseChangesFromContent(props.rawContent)
  parsedChangesCache.set(cacheKey, changes)
  
  // 限制缓存大小
  if (parsedChangesCache.size > 10) {
    const firstKey = parsedChangesCache.keys().next().value
    parsedChangesCache.delete(firstKey)
  }
  
  return changes
})

// 过滤后的数据
const filteredChanges = computed(() => {
  let filtered = parsedChanges.value
  
  // 搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(change => 
      change.name?.toLowerCase().includes(keyword) ||
      change.position?.toLowerCase().includes(keyword) ||
      change.reason?.toLowerCase().includes(keyword)
    )
  }
  
  // 职务过滤
  if (positionFilter.value) {
    filtered = filtered.filter(change => 
      change.position?.includes(positionFilter.value)
    )
  }
  
  // 变动类型过滤
  if (changeType.value !== 'all') {
    filtered = filtered.filter(change => 
      changeType.value === 'increase' ? change.changeAmount > 0 :
      changeType.value === 'decrease' ? change.changeAmount < 0 :
      changeType.value === 'nochange' ? change.changeAmount === 0 : true
    )
  }
  
  return filtered
})

// 排序后的数据
const sortedChanges = computed(() => {
  const sorted = [...filteredChanges.value]
  
  sorted.sort((a, b) => {
    let comparison = 0
    
    switch (sortBy.value) {
      case 'date':
        comparison = new Date(b.date || '').getTime() - new Date(a.date || '').getTime()
        break
      case 'name':
        comparison = (a.name || '').localeCompare(b.name || '')
        break
      case 'amount':
        comparison = Math.abs(b.changeAmount || 0) - Math.abs(a.changeAmount || 0)
        break
      case 'position':
        comparison = (a.position || '').localeCompare(b.position || '')
        break
    }
    
    return sortOrder.value === 'desc' ? comparison : -comparison
  })
  
  return sorted
})

// 分页数据
const paginatedChanges = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return sortedChanges.value.slice(start, end)
})

// 统计信息
const overviewCount = computed(() => parsedChanges.value.length)
const overviewCountLabel = computed(() => '变动记录')
const overviewAmount = computed(() => {
  const total = parsedChanges.value.reduce((sum, change) => sum + Math.abs(change.changeAmount || 0), 0)
  return formatAmount(total)
})
const overviewAmountLabel = computed(() => '变动总额')
const overviewMetric = computed(() => {
  const increases = parsedChanges.value.filter(c => c.changeAmount > 0).length
  const decreases = parsedChanges.value.filter(c => c.changeAmount < 0).length
  return `${increases}增/${decreases}减`
})
const overviewMetricLabel = computed(() => '增减统计')
const latestDate = computed(() => {
  const dates = parsedChanges.value.map(c => c.date).filter(Boolean)
  return dates.length > 0 ? dates.sort().reverse()[0] : '无'
})
const latestDateLabel = computed(() => '最新变动')

// 职务选项
const positionOptions = computed(() => {
  const positions = new Set(parsedChanges.value.map(c => c.position).filter(Boolean))
  return Array.from(positions).sort()
})

// 是否有数据
const hasAnyData = computed(() => parsedChanges.value.length > 0)

// 分页信息
const totalPages = computed(() => Math.ceil(sortedChanges.value.length / pageSize.value))

// 监听搜索和过滤变化，重置页码
watch([searchKeyword, positionFilter, changeType], () => {
  currentPage.value = 1
})

// 解析变动数据
function parseChangesFromContent(content: string): any[] {
  if (!content) return []
  
  const changes: any[] = []
  
  // 查找高管变动表格
  const tableMatch = content.match(/【1\.高管及相关持股变动】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (!tableMatch) return changes
  
  const tableContent = tableMatch[1]
  const lines = tableContent.split('\n').filter(line => {
    // 必须包含分隔符
    if (!line.includes('｜')) return false
    
    // 排除分隔线
    if (/^\s*[├─┼┴┬]+/.test(line.trim())) return false
    
    // 更精确的表头识别：排除包含多个表头关键词的行
    const headerKeywords = ['姓名', '变动日期', '变动数量', '成交均价', '变动原因', '变动后股数', '董监高姓名', '职务', '关系']
    const headerCount = headerKeywords.filter(keyword => line.includes(keyword)).length
    
    // 如果包含3个或以上表头关键词，认为是表头
    if (headerCount >= 3) return false
    
    // 如果只包含"姓名"但没有其他数据特征，可能是表头
    if (line.includes('姓名') && !/\d/.test(line)) return false
    
    return true
  })
  
  for (const line of lines) {
    const change = parseChangeLine(line)
    if (change.name) {
      changes.push(change)
    }
  }
  
  return changes
}

// 解析单行变动数据
function parseChangeLine(line: string): any {
  const columns = line.split('｜').map(col => col.trim()).filter(col => col)
  
  if (columns.length < 4) return {}
  
  return {
    name: columns[0] || '',
    position: columns[1] || '',
    date: columns[2] || '',
    changeAmount: parseChangeAmount(columns[3] || ''),
    reason: columns[4] || '',
    sharesAfter: columns[5] || ''
  }
}

// 解析变动金额
function parseChangeAmount(amountStr: string): number {
  if (!amountStr) return 0
  
  const cleanAmount = amountStr.replace(/[^\d.-]/g, '')
  const amount = parseFloat(cleanAmount)
  
  // 处理 NaN 情况
  if (isNaN(amount)) return 0
  
  if (amountStr.includes('减少') || amountStr.includes('-')) {
    return -Math.abs(amount)
  }
  
  return Math.abs(amount)
}

// 格式化金额
function formatAmount(amount: number): string {
  // 处理 NaN 和无效值
  if (isNaN(amount) || !isFinite(amount)) {
    return '0元'
  }
  
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(2)}亿`
  } else if (amount >= 10000) {
    return `${(amount / 10000).toFixed(2)}万`
  } else {
    return `${amount.toFixed(2)}元`
  }
}

// 格式化变动金额显示
function formatChangeAmount(amount: number): string {
  const absAmount = Math.abs(amount)
  const formatted = formatAmount(absAmount)
  return amount > 0 ? `+${formatted}` : amount < 0 ? `-${formatted}` : formatted
}

// 获取变动金额样式类
function getChangeAmountClass(amount: number): string {
  if (amount > 0) return 'amount-increase'
  if (amount < 0) return 'amount-decrease'
  return 'amount-no-change'
}

// 表格行点击处理
const handleRowClick = (row: any) => {
  // 可以在这里添加行点击的处理逻辑
}

// 格式化日期
const formatDate = (date: string): string => {
  if (!date) return '-'
  // 支持多种日期格式
  const cleanDate = date.replace(/[^\d]/g, '')
  if (cleanDate.length === 8) {
    return `${cleanDate.slice(0,4)}-${cleanDate.slice(4,6)}-${cleanDate.slice(6,8)}`
  }
  return date
}

// 格式化持股数量
const formatShares = (shares: string): string => {
  if (!shares || shares.trim() === '') return '-'
  
  const num = parseFloat(shares.replace(/,/g, ''))
  if (isNaN(num)) return shares
  
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(2)}亿股`
  } else if (num >= 10000) {
    return `${(num / 10000).toFixed(2)}万股`
  } else {
    return `${num.toFixed(0)}股`
  }
}

// 分页处理函数
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}
</script>

<style scoped>
.executive-changes {
  padding: 20px;
  background: #fff;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e0e0e0;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.section-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.toolbar-input {
  width: 200px;
}

.toolbar-select {
  width: 150px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-content h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
}

.empty-description {
  margin: 0 0 16px 0;
  font-size: 14px;
}

.empty-tips {
  margin-top: 16px;
}

.changes-content {
  margin-top: 20px;
}

.shares-overview {
  margin-bottom: 24px;
}

.overview-card {
  height: 100px;
}

.card-content {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 16px;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: #f0f9ff;
  color: #409eff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.card-info {
  flex: 1;
}

.card-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  line-height: 1;
  margin-bottom: 4px;
}

.card-label {
  font-size: 12px;
  color: #666;
}

.shares-table {
  margin-top: 20px;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.toolbar-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.changes-table {
  margin-bottom: 16px;
}

/* 金额样式 */
.amount-increase {
  color: #67c23a;
  font-weight: 500;
}

.amount-decrease {
  color: #f56c6c;
  font-weight: 500;
}

.amount-no-change {
  color: #909399;
}

/* 分页样式 */
.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}

:deep(.el-table__row) {
  cursor: pointer;
}

:deep(.el-table__row:hover) {
  background-color: #f5f7fa;
}
</style>
