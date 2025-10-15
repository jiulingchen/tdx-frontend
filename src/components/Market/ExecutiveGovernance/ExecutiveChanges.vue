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

      <!-- 详情表格：优先展示“变动记录表”，无表时回退展示“有持股高管表” -->
      <div class="shares-table">
        <template v-if="parsedChanges.length > 0">
          <!-- 过滤工具条与汇总概览 -->
          <div class="table-toolbar">
            <el-radio-group v-model="changeType" size="small">
              <el-radio-button label="all">全部</el-radio-button>
              <el-radio-button label="inc">增持</el-radio-button>
              <el-radio-button label="dec">减持</el-radio-button>
            </el-radio-group>
            <el-select v-model="reasonFilter" size="small" placeholder="变动原因" clearable class="reason-select">
              <el-option v-for="r in reasonOptions" :key="r" :label="r" :value="r" />
            </el-select>
            <div class="summary-chips">
              <el-tag size="small" type="info">记录 {{ filteredChanges.length }}</el-tag>
              <el-tag size="small" type="success">增持 {{ incCount }}</el-tag>
              <el-tag size="small" type="danger">减持 {{ decCount }}</el-tag>
              <el-tag size="small" type="warning">净变动 {{ netChangeFormatted }}</el-tag>
            </div>
          </div>
          <el-table 
            :data="filteredChanges" 
            border 
            stripe 
            size="small"
            class="executive-table"
            :default-sort="{ prop: 'changeDate', order: 'descending' }"
            height="450"
            :max-height="450"
          >
            <el-table-column prop="name" label="股份变动人" width="90" fixed="left" show-overflow-tooltip />
            <el-table-column prop="changeDate" label="变动日期" sortable>
              <template #default="{ row }">{{ formatDate(row.changeDate) }}</template>
            </el-table-column>
            <el-table-column 
              prop="changeAmount" 
              label="变动数量(股)" 
              width="120" 
              sortable 
              align="right"
              :sort-method="(a: any, b: any) => toNumber(a.changeAmount) - toNumber(b.changeAmount)"
            >
              <template #default="{ row }">
                <span :class="getAmountClass(row.changeAmount)">{{ formatChangeAmount(row.changeAmount) }}</span>
              </template>
            </el-table-column>
            <el-table-column 
              prop="avgPrice" 
              label="成交均价(元)" 
              width="110" 
              align="right"
              sortable
              :sort-method="(a: any, b: any) => toNumber(a.avgPrice) - toNumber(b.avgPrice)"
            >
              <template #default="{ row }">{{ formatPrice(row.avgPrice) }}</template>
            </el-table-column>
            <el-table-column prop="reason" label="变动原因" min-width="180" show-overflow-tooltip />
            <el-table-column prop="afterShares" label="变动后股数(股)" width="130" align="right">
              <template #default="{ row }">{{ formatShares(row.afterShares) }}</template>
            </el-table-column>
            <el-table-column prop="executiveName" label="董监高姓名" width="90" show-overflow-tooltip />
            <el-table-column prop="position" label="职务" min-width="100" show-overflow-tooltip />
            <el-table-column prop="relation" label="关系" width="70" show-overflow-tooltip />
          </el-table>
        </template>
        <template v-else>
          <el-table 
            :data="filteredExecutives" 
            border 
            stripe 
            size="small"
            class="executive-table"
            :default-sort="{ prop: 'shareRatio', order: 'descending' }"
          >
            <el-table-column prop="name" label="姓名" width="100" fixed="left">
              <template #default="{ row }">
                <div class="name-cell">
                  <el-icon class="name-icon"><User /></el-icon>
                  <span class="name-text">{{ row.name }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="position" label="职务" width="120" show-overflow-tooltip />
            <el-table-column prop="shares" label="持股数量" width="120" sortable>
              <template #default="{ row }">
                <div class="shares-cell">
                  <span class="shares-value">{{ formatShares(row.shares) }}</span>
                  <el-tag v-if="row.shares && row.shares !== '0'" type="success" size="small" class="shares-tag">有持股</el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="shareRatio" label="持股比例" width="100" sortable>
              <template #default="{ row }">
                <div class="ratio-cell">
                  <span class="ratio-value">{{ row.shareRatio || '-' }}</span>
                  <div v-if="row.shareRatio" class="ratio-bar">
                    <div class="ratio-fill" :style="{ width: getRatioWidth(row.shareRatio) }"></div>
                  </div>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </template>
      </div>

      
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { User, Money, TrendCharts, Calendar } from '@element-plus/icons-vue'
import type { ExecutiveGovernanceData } from '@/modules/market/types/executiveGovernanceTypes'

// Props
interface Props {
  data: ExecutiveGovernanceData | null
  rawContent?: string
}

const props = defineProps<Props>()

// 计算属性
// 解析【1.高管及相关持股变动】表格为记录数组
function parseExecutiveChanges(content: string) {
  if (!content) return [] as any[]
  // 标准化换行/空白字符，兼容 Windows CRLF 与表格字符
  const normalized = content
    .replace(/\r\n?/g, '\n')
    .replace(/[\u3000\t]+/g, ' ')

  // 检查是否包含"无数据"标识
  const noDataKeywords = ['无数据', '暂无数据', '无变动', '暂无变动', '无记录', '暂无记录']
  if (noDataKeywords.some(keyword => normalized.includes(keyword))) {
    return [] as any[]
  }

  // 提取【1.高管及相关持股变动】表格主体
  const sectionMatch = normalized.match(/【1\.高管及相关持股变动】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (!sectionMatch) return [] as any[]
  const tableContent = sectionMatch[1] || ''

  const splitCols = (line: string) => line.split('｜').map(s => s.trim()).filter(Boolean)

  const lines = tableContent.split('\n').filter(line => {
    // 必须包含分隔符
    if (!line.includes('｜')) return false
    
    // 排除分隔线
    if (/^\s*[├─┼┴┬]+/.test(line.trim())) return false
    
    // 更精确的表头识别：排除包含多个表头关键词的行
    const headerKeywords = ['股份变动人', '变动日期', '变动股份', '成交均价', '变动原因', '变动后股数', '董监高人员', '董监高姓名', '职务', '关系']
    const headerCount = headerKeywords.filter(keyword => line.includes(keyword)).length
    
    // 如果包含3个或以上表头关键词，认为是表头
    if (headerCount >= 3) return false
    
    // 如果只包含"姓名"但没有其他数据特征，可能是表头
    if (line.includes('姓名') && !/\d/.test(line)) return false
    
    // 必须有数字（表示是数据行）
    if (!/\d/.test(line)) return false
    
    return true
  })
  const records: any[] = []
  for (const line of lines) {
    const cols = splitCols(line)
    // 预期列: 姓名, 变动日期, 数量(股), 成交均价(元), 变动原因, 变动后股数(股), 董监高姓名, 职务, 关系
    if (cols.length >= 9) {
      const name = cols[0]
      const changeDate = cols[1]
      const changeAmount = cols[2]
      const avgPrice = cols[3]
      const reason = cols[4]
      const afterShares = cols[5]
      const executiveName = cols[6]
      const position = cols[7]
      const relation = cols[8]

      records.push({
        name,
        changeDate,
        changeAmount,
        avgPrice,
        reason,
        afterShares,
        executiveName,
        position,
        relation,
        shares: afterShares || '0',
        shareRatio: ''
      })
    }
  }
  return records
}

const executivesWithShares = computed(() => {
  // 优先解析原始内容中的持股变动表
  if (props.rawContent) {
    const parsed = parseExecutiveChanges(props.rawContent)
    // 如果原始内容解析出数据，直接返回
    if (parsed.length > 0) return parsed
    
    // 如果原始内容包含"无数据"标识，返回空数组，不使用回退数据
    const noDataKeywords = ['无数据', '暂无数据', '无变动', '暂无变动', '无记录', '暂无记录']
    if (props.rawContent && noDataKeywords.some(keyword => props.rawContent?.includes(keyword))) {
      return []
    }
  }
  
  // 只有在没有原始内容时才使用结构化数据作为回退
  if (!props.rawContent && props.data) {
    const allExecutives = [
      ...(props.data.executives || []),
      ...(props.data.boardMembers || []),
      ...(props.data.supervisoryMembers || [])
    ]
    return allExecutives.filter(exec => 
      exec && exec.shares && exec.shares.trim() !== '' && exec.shares !== '0'
    )
  }
  
  return []
})

// 解析模式：有变动记录表即启用
const parsedChanges = computed(() => {
  if (!props.rawContent) return [] as any[]
  return parseExecutiveChanges(props.rawContent)
})

const hasAnyData = computed(() => parsedChanges.value.length > 0 || executivesWithShares.value.length > 0)

// 过滤与统计
const changeType = ref<'all' | 'inc' | 'dec'>('all')
const reasonFilter = ref('')
const reasonOptions = computed(() => {
  const set = new Set<string>()
  parsedChanges.value.forEach((r:any)=>{ if (r.reason) set.add(r.reason) })
  return Array.from(set)
})

const filteredChanges = computed(() => {
  const type = changeType.value
  const reason = reasonFilter.value
  return parsedChanges.value.filter((r:any) => {
    const n = toNumber(r.changeAmount)
    const hitType = type === 'all' || (type === 'inc' && n > 0) || (type === 'dec' && n < 0)
    const hitReason = !reason || r.reason === reason
    return hitType && hitReason
  })
})

const incCount = computed(() => filteredChanges.value.filter((r:any)=>toNumber(r.changeAmount) > 0).length)
const decCount = computed(() => filteredChanges.value.filter((r:any)=>toNumber(r.changeAmount) < 0).length)
const netChangeFormatted = computed(() => {
  const net = filteredChanges.value.reduce((acc:number,r:any)=>acc + toNumber(r.changeAmount), 0)
  return formatChangeAmount(net)
})

// 搜索与筛选
const searchKeyword = ref('')
const positionFilter = ref('')

const positionOptions = computed(() => {
  const set = new Set<string>()
  executivesWithShares.value.forEach((e: any) => {
    if (e.position) set.add(e.position)
  })
  return Array.from(set)
})

const filteredExecutives = computed(() => {
  const kw = searchKeyword.value.trim()
  const pos = positionFilter.value
  return executivesWithShares.value.filter((e: any) => {
    const hitKw = !kw || [e.name, e.position, e.reason].some((v: string) => v && String(v).includes(kw))
    const hitPos = !pos || e.position === pos
    return hitKw && hitPos
  })
})

// 概览：根据模式动态展示
const overviewCount = computed(() => parsedChanges.value.length > 0 ? parsedChanges.value.length : executivesWithShares.value.length)
const overviewCountLabel = computed(() => parsedChanges.value.length > 0 ? '变动记录' : '持股高管')

const overviewAmount = computed(() => {
  if (parsedChanges.value.length > 0) {
    const sum = parsedChanges.value.reduce((acc, r) => acc + parseFloat((r.changeAmount || '0').toString().replace(/,/g, '')), 0)
    return formatChangeAmount(sum)
  }
  const total = executivesWithShares.value.reduce((sum, exec) => sum + (parseFloat((exec.shares || '0').toString().replace(/,/g, '')) || 0), 0)
  return formatShares(total.toString())
})
const overviewAmountLabel = computed(() => parsedChanges.value.length > 0 ? '净变动股数' : '总持股数')

const overviewMetric = computed(() => {
  if (parsedChanges.value.length > 0) {
    const prices = parsedChanges.value.map((r:any) => parseFloat((r.avgPrice || '0').toString())).filter((n:number) => !isNaN(n) && n > 0)
    if (prices.length === 0) return '-'
    const avg = prices.reduce((a:number,b:number)=>a+b,0)/prices.length
    return formatPrice(avg)
  }
  return averageShareRatio.value
})
const overviewMetricLabel = computed(() => parsedChanges.value.length > 0 ? '平均成交价' : '平均持股比例')

const latestDate = computed(() => {
  if (parsedChanges.value.length > 0) {
    const dates = parsedChanges.value.map((r:any)=>r.changeDate).filter(Boolean)
    return dates.length ? dates.sort().reverse()[0] : '-'
  }
  return props.data?.updateDate || '-'
})
const latestDateLabel = computed(() => parsedChanges.value.length > 0 ? '最新变动日期' : '更新日期')

const averageShareRatio = computed(() => {
  const ratios = executivesWithShares.value
    .map(exec => parseFloat(exec.shareRatio?.replace('%', '') || '0'))
    .filter(ratio => ratio > 0)
  
  if (ratios.length === 0) return '0%'
  
  const average = ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length
  return `${average.toFixed(2)}%`
})


// 工具函数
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

const formatChangeAmount = (amount: string | number): string => {
  const raw = typeof amount === 'number' ? amount : parseFloat((amount || '0').toString().replace(/,/g, ''))
  if (isNaN(raw)) return '0股' // 改进：返回有意义的默认值而不是原始字符串
  const sign = raw > 0 ? '+' : ''
  const abs = Math.abs(raw)
  if (abs >= 100000000) return `${sign}${(abs/100000000).toFixed(2)}亿股`
  if (abs >= 10000) return `${sign}${(abs/10000).toFixed(2)}万股`
  return `${sign}${abs.toFixed(0)}股`
}

const getAmountClass = (amount: string | number) => {
  const n = typeof amount === 'number' ? amount : parseFloat((amount || '0').toString().replace(/,/g, ''))
  if (isNaN(n)) return ''
  return n > 0 ? 'amount-pos' : n < 0 ? 'amount-neg' : ''
}

const formatPrice = (price: string | number): string => {
  const n = typeof price === 'number' ? price : parseFloat((price || '0').toString())
  if (isNaN(n) || n <= 0) return '-'
  return n.toFixed(2)
}

const formatDate = (d: string): string => {
  // 支持 20180926 或 2018-09-26
  const s = (d || '').replace(/[^\d]/g, '')
  if (s.length === 8) return `${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}`
  return d || '-'
}


const getRatioWidth = (ratio: string): string => {
  const num = parseFloat(ratio.replace('%', '')) || 0
  // 最大显示宽度为100%，超过100%的按100%显示
  const width = Math.min(num, 100)
  return `${width}%`
}

// 工具：将任意数字文本转为 number（用于表格排序）
const toNumber = (v: any): number => {
  if (v === null || v === undefined) return 0
  const s = String(v).replace(/,/g, '').replace(/[^\d\-\.]/g, '')
  const n = parseFloat(s)
  return isNaN(n) ? 0 : n
}

</script>

<style scoped>
.executive-changes {
  padding: 16px 20px; /* 与父级卡片边界留白，视觉更舒适 */
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.section-title {
  flex: 1 1 auto;
  min-width: 200px;
}

.section-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-left: auto;
  flex-wrap: wrap;
}

.toolbar-input { width: 200px; }
.toolbar-select { width: 160px; }

@media (max-width: 768px) {
  .section-actions { width: 100%; justify-content: flex-start; }
  .toolbar-input { width: 160px; }
  .toolbar-select { width: 140px; }
}

.section-summary {
  display: flex;
  gap: 8px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 20px;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-content h4 {
  color: #606266;
  font-size: 16px;
  font-weight: 500;
  margin: 0;
}

.empty-description {
  color: #909399;
  font-size: 14px;
  margin: 0;
  line-height: 1.5;
}

.empty-tips {
  margin-top: 8px;
}

.changes-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.shares-overview {
  margin-bottom: 12px;
}

.overview-card {
  height: 100px;
}

.card-content {
  display: flex;
  align-items: center;
  gap: 16px;
  height: 100%;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: linear-gradient(135deg, #409eff, #67c23a);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
}

.card-info {
  flex: 1;
}

.card-value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}

.card-label {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.shares-table {
  margin-bottom: 12px;
}

.executive-table {
  font-size: 14px;
}

.name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.name-icon {
  color: #409eff;
  font-size: 16px;
}

.name-text {
  font-weight: 500;
  color: #303133;
}

.shares-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.shares-value {
  font-weight: 500;
  color: #303133;
}

.shares-tag {
  align-self: flex-start;
}

.ratio-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ratio-value {
  font-weight: 500;
  color: #303133;
}

.ratio-bar {
  width: 100%;
  height: 4px;
  background: #f0f0f0;
  border-radius: 2px;
  overflow: hidden;
}

.ratio-fill {
  height: 100%;
  background: linear-gradient(90deg, #67c23a, #409eff);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.salary-value {
  font-weight: 500;
  color: #e6a23c;
}

.resume-cell {
  max-width: 200px;
}

.resume-text {
  color: #606266;
  line-height: 1.4;
}

.no-resume {
  color: #c0c4cc;
  font-style: italic;
}

.trend-analysis {
  margin-top: 20px;
}

.trend-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 16px 0;
}

.trend-content {
  margin-top: 16px;
}

.trend-text {
  margin: 0;
}

.trend-text p {
  margin: 8px 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
}

:deep(.el-table th) {
  background-color: #f8f9fa;
  font-weight: 600;
}

:deep(.el-table .el-table__row:hover) {
  background-color: #f5f7fa;
}

:deep(.el-card__body) {
  padding: 20px;
}

.amount-pos { color: #67c23a; }
.amount-neg { color: #f56c6c; }

.table-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0 12px 0;
}
.reason-select { width: 160px; }
.summary-chips { display: flex; gap: 8px; margin-left: auto; }
@media (max-width: 768px) {
  .table-toolbar { flex-wrap: wrap; }
  .summary-chips { width: 100%; justify-content: flex-start; margin-left: 0; }
}
</style>
