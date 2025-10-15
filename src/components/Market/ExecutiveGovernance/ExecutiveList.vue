<template>
  <div class="executive-list">
    <div class="section-header">
      <h3 class="section-title">高管列表</h3>
      <div class="section-toolbar">
        <el-input
          v-model="searchKeyword"
          size="small"
          placeholder="搜索姓名/职务/学历"
          clearable
          class="toolbar-input"
        />
        <div class="section-summary">
          <el-tag type="primary" size="small">高管 {{ listExecutives.length }} 人</el-tag>
          <el-tag type="success" size="small">董事会 {{ listBoard.length }} 人</el-tag>
          <el-tag type="info" size="small">监事会 {{ listSupervisory.length }} 人</el-tag>
        </div>
      </div>
    </div>

    <div v-if="allExecutives.length === 0" class="empty-state">
      <el-icon class="empty-icon"><User /></el-icon>
      <p>暂无高管信息</p>
    </div>

    <div v-else class="list-content">
      <!-- 高管统计概览 -->
      <div class="executive-overview">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card class="overview-card">
              <div class="card-content">
                <div class="card-icon executives">
                  <el-icon><User /></el-icon>
                </div>
                <div class="card-info">
                  <div class="card-value">{{ listExecutives.length }}</div>
                  <div class="card-label">高管</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="overview-card">
              <div class="card-content">
                <div class="card-icon board">
                  <el-icon><OfficeBuilding /></el-icon>
                </div>
                <div class="card-info">
                  <div class="card-value">{{ listBoard.length }}</div>
                  <div class="card-label">董事会</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="overview-card">
              <div class="card-content">
                <div class="card-icon supervisory">
                  <el-icon><Monitor /></el-icon>
                </div>
                <div class="card-info">
                  <div class="card-value">{{ listSupervisory.length }}</div>
                  <div class="card-label">监事会</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="overview-card">
              <div class="card-content">
                <div class="card-icon independent">
                  <el-icon><Star /></el-icon>
                </div>
                <div class="card-info">
                  <div class="card-value">{{ independentCount }}</div>
                  <div class="card-label">独立董事</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 高管分类标签页 -->
      <el-tabs v-model="activeTab" class="executive-tabs">
        <!-- 高管标签页 -->
        <el-tab-pane label="高管" name="executives">
          <template #label>
            <span class="tab-label">
              <el-icon><User /></el-icon>
              高管 ({{ listExecutives.length }})
            </span>
          </template>
          <div class="tab-content">
            <ExecutiveTable 
              :data="filteredExecutivesFrom(listExecutives)" 
              :type="'executive'"
              @row-click="handleRowClick"
            />
          </div>
        </el-tab-pane>

        <!-- 董事会标签页 -->
        <el-tab-pane label="董事会" name="board">
          <template #label>
            <span class="tab-label">
              <el-icon><OfficeBuilding /></el-icon>
              董事会 ({{ listBoard.length }})
            </span>
          </template>
          <div class="tab-content">
            <ExecutiveTable 
              :data="filteredExecutivesFrom(listBoard)" 
              :type="'board'"
              @row-click="handleRowClick"
            />
          </div>
        </el-tab-pane>

        <!-- 监事会标签页 -->
        <el-tab-pane label="监事会" name="supervisory">
          <template #label>
            <span class="tab-label">
              <el-icon><Monitor /></el-icon>
              监事会 ({{ listSupervisory.length }})
            </span>
          </template>
          <div class="tab-content">
            <ExecutiveTable 
              :data="filteredExecutivesFrom(listSupervisory)" 
              :type="'supervisory'"
              @row-click="handleRowClick"
            />
          </div>
        </el-tab-pane>
      </el-tabs>

      <!-- 高管详情弹窗 -->
      <el-dialog
        v-model="detailVisible"
        :title="`${selectedExecutive?.name} - 详细信息`"
        width="700px"
        :close-on-click-modal="false"
      >
        <div v-if="selectedExecutive" class="executive-detail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="姓名">{{ selectedExecutive.name }}</el-descriptions-item>
            <el-descriptions-item label="职务">{{ selectedExecutive.position }}</el-descriptions-item>
            <el-descriptions-item label="任职起始日">{{ selectedExecutive.termStart || '-' }}</el-descriptions-item>
            <el-descriptions-item label="性别">{{ selectedExecutive.gender }}</el-descriptions-item>
            <el-descriptions-item label="学历">{{ selectedExecutive.education }}</el-descriptions-item>
            <el-descriptions-item label="持股数">{{ formatShares(selectedExecutive.shares) }}</el-descriptions-item>
            <el-descriptions-item label="薪酬">{{ formatSalary(selectedExecutive.salary) }}</el-descriptions-item>
          </el-descriptions>
          
          <div class="resume-section">
            <div class="resume-label">简介</div>
            <div class="resume-detail">
              {{ selectedExecutive.resume || '暂无简介信息' }}
            </div>
          </div>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { User, OfficeBuilding, Monitor, Star } from '@element-plus/icons-vue'
import type { ExecutiveInfo, BoardMember, SupervisoryMember } from '@/modules/market/types/executiveGovernanceTypes'
import ExecutiveTable from './ExecutiveTable.vue'

// Props
interface Props {
  executives: ExecutiveInfo[]
  boardMembers: BoardMember[]
  supervisoryMembers: SupervisoryMember[]
  rawContent?: string
}

const props = defineProps<Props>()

// 解析【2.高管列表】
function parseExecutiveList(content: string) {
  if (!content) return { executives: [] as ExecutiveInfo[], board: [] as BoardMember[], supervisory: [] as SupervisoryMember[] }
  // 1) 规范换行与空白，兼容 CRLF、全角空格/Tab
  const normalized = content.replace(/\r\n?/g, '\n').replace(/[\u3000\t]+/g, ' ')

  // 2) 直接搜索包含高管信息的表格，不依赖段落边界
  // 查找所有可能的表格块
  const allTableBlocks: string[] = []
  const lines = normalized.split('\n')
  let collecting = false
  let current: string[] = []
  
  for (const ln of lines) {
    if (!collecting && ln.includes('┌')) {
      collecting = true
      current = []
    }
    if (collecting) current.push(ln)
    if (collecting && ln.includes('└')) {
      allTableBlocks.push(current.join('\n'))
      collecting = false
      current = []
    }
  }
  
  // 过滤出包含高管信息的表格（有姓名、性别、职务等列）
  const executiveTableBlocks = allTableBlocks.filter(block => {
    const headerWindow = block.split('\n').slice(0, 5).join('\n')
    const hasName = headerWindow.includes('姓名')
    const hasGender = headerWindow.includes('性别')
    const hasPosition = headerWindow.includes('职务') || headerWindow.includes('公司职务')
    const hasEducation = headerWindow.includes('学历')
    const hasSalary = headerWindow.includes('薪酬')
    const hasShares = headerWindow.includes('持股')
    
    const hitCount = [hasName, hasGender, hasPosition, hasEducation, hasSalary, hasShares].filter(Boolean).length
    
    return hitCount >= 4 // 至少命中4个关键列
  })
  
  if (executiveTableBlocks.length === 0) return { executives: [], board: [], supervisory: [] }

  const headerKeywords = ['姓名', '性别', '公司职务', '学历', '薪酬', '持股数']
  const isDivider = (line: string) => /^\s*[├─┼┴┬]+/.test(line.trim())
  const isHeader = (line: string) => headerKeywords.some(k => line.includes(k))
  const isRow = (line: string) => (line.includes('｜') || line.includes('|')) && !isDivider(line) && !isHeader(line)
  const splitCols = (line: string) => line.split(/[｜|]/).map(s => s.trim()).filter(Boolean)
  const cleanDash = (v: string) => v === '-' || v === '—' ? '' : v
  
  // 增强的行过滤：排除详情表格（只有3列或4列的表格）
  const isMainTableRow = (line: string) => {
    if (!isRow(line)) return false
    const cols = splitCols(line)
    // 主表格应该有6列，详情表格只有3-4列
    return cols.length >= 5 && !cols.join('').includes('姓名：') && !cols.join('').includes('职务：')
  }

  const toItem = (cols: string[]) => ({
    name: cleanDash(cols[0] || ''),
    gender: cleanDash(cols[1] || ''),
    position: cleanDash(cols[2] || ''),
    education: cleanDash(cols[3] || ''),
    salary: cleanDash(cols[4] || ''),
    shares: cleanDash(cols[5] || ''),
    age: '', termStart: '', termEnd: '', shareRatio: '', resume: ''
  }) as unknown as ExecutiveInfo

  // 解析详情表格中的任职起始日和简介信息
  const parseDetailInfo = (content: string, name: string) => {
    const normalized = content.replace(/\r\n?/g, '\n').replace(/[\u3000\t]+/g, ' ')
    
    // 查找该人员的详情表格 - 使用更精确的匹配
    const nameEscaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    
    // 先尝试匹配到下一个"姓名："或文档结束
    let detailMatch = normalized.match(new RegExp(`姓名：${nameEscaped}[\\s\\S]*?(?=姓名：|$)`, 'g'))
    
    // 如果没找到，尝试匹配到下一个"【"段落
    if (!detailMatch) {
      detailMatch = normalized.match(new RegExp(`姓名：${nameEscaped}[\\s\\S]*?(?=【|$)`, 'g'))
    }
    
    if (!detailMatch) {
      return { termStart: '', resume: '' }
    }
    
    const detailContent = detailMatch[0]
    
    // 检查是否包含"简介："
    const hasResume = detailContent.includes('简介：')
    
    // 提取任职起始日
    const termStartMatch = detailContent.match(/任职起始日：([^｜\n]+)/)
    const termStart = termStartMatch && termStartMatch[1] ? termStartMatch[1].trim() : ''
    
    // 提取简介 - 使用更宽松的匹配
    let resume = ''
    if (hasResume) {
      // 查找"简介："后的所有内容，直到下一个"姓名："或"【"段落或文档结束
      const resumeMatch = detailContent.match(/简介：([\s\S]*?)(?=姓名：|【|$)/)
      if (resumeMatch && resumeMatch[1]) {
        resume = resumeMatch[1]
          .replace(/[｜\n]/g, ' ')
          .replace(/└[─┴┬├┼┘┌┐]+┘/g, '') // 删除表格边框符号
          .replace(/[└┘┌┐├┤┬┴┼─]+/g, '') // 删除所有表格符号
          .replace(/\s+/g, ' ')
          .trim()
      } else {
        // 如果上面的匹配失败，尝试更简单的匹配
        const simpleMatch = detailContent.match(/简介：([\s\S]*)/)
        if (simpleMatch && simpleMatch[1]) {
          resume = simpleMatch[1]
            .replace(/[｜\n]/g, ' ')
            .replace(/└[─┴┬├┼┘┌┐]+┘/g, '') // 删除表格边框符号
            .replace(/[└┘┌┐├┤┬┴┼─]+/g, '') // 删除所有表格符号
            .replace(/\s+/g, ' ')
            .trim()
        }
      }
    }
    
    return { termStart, resume }
  }

  const executives: ExecutiveInfo[] = []
  const board: BoardMember[] = []
  const supervisory: SupervisoryMember[] = []

  for (const block of executiveTableBlocks) {
    // 跳过非人员清单的三列"详情/简介"类表：要求表头附近必须含关键列名
    const headerWindow = block.split('\n').slice(0, 5).join('\n')
    const headerHitCount = headerKeywords.filter(k => headerWindow.includes(k)).length
    if (headerHitCount < 3) {
      continue
    }
    const body = block
      .replace(/^.*?\n/, '') // 去掉首行框线
      .replace(/\n.*?$/,'')   // 去掉末行框线
    const rows = body.split('\n').filter(isMainTableRow)
    const items = rows.map(splitCols).filter(cols => cols.length >= 5 && !cols.join('').includes('合计'))
    for (const cols of items) {
      const item = toItem(cols)
      
      // 解析详情信息
      const detailInfo = parseDetailInfo(normalized, item.name)
      item.termStart = detailInfo.termStart
      item.resume = detailInfo.resume
      
      const pos = item.position || ''
      if (pos.includes('董事')) {
        board.push({ ...(item as any), isIndependent: pos.includes('独立') } as BoardMember)
      } else if (pos.includes('监事')) {
        supervisory.push(item as unknown as SupervisoryMember)
      } else {
        executives.push(item)
      }
    }
  }

  return { executives, board, supervisory }
}

const parsed = computed(() => {
  if (!props.rawContent) return null
  return parseExecutiveList(props.rawContent)
})

const listExecutives = computed(() => parsed.value ? parsed.value.executives : props.executives)
const listBoard = computed(() => parsed.value ? parsed.value.board : props.boardMembers)
const listSupervisory = computed(() => parsed.value ? parsed.value.supervisory : props.supervisoryMembers)

// 响应式数据
const activeTab = ref('executives')
const searchKeyword = ref('')
const detailVisible = ref(false)
const selectedExecutive = ref<ExecutiveInfo | BoardMember | SupervisoryMember | null>(null)

// 计算属性
const allExecutives = computed(() => {
  return [...listExecutives.value, ...listBoard.value, ...listSupervisory.value]
})

const independentCount = computed(() => {
  return (listBoard.value as any[]).filter(member => (member as any).isIndependent).length
})

const matchKw = (t: string, kw: string) => (t || '').includes(kw)

const filteredExecutivesFrom = (arr: Array<ExecutiveInfo | BoardMember | SupervisoryMember>) => {
  const kw = searchKeyword.value.trim()
  if (!kw) return arr
  return arr.filter((e: any) => [e.name, e.position, e.education].some((v: any) => matchKw(String(v || ''), kw)))
}

// 事件处理
const handleRowClick = (executive: ExecutiveInfo | BoardMember | SupervisoryMember) => {
  selectedExecutive.value = executive
  detailVisible.value = true
}

// 工具函数
const formatSalary = (salary: string): string => {
  if (!salary || salary.trim() === '') return '-'
  
  if (salary.includes('万') || salary.includes('亿') || salary.includes('元')) {
    return salary
  }
  
  const num = parseFloat(salary.replace(/,/g, ''))
  if (isNaN(num)) return salary
  
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(2)}亿`
  } else if (num >= 10000) {
    return `${(num / 10000).toFixed(2)}万`
  } else {
    return `${num.toFixed(2)}元`
  }
}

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
</script>

<style scoped>
.executive-list {
  padding: 16px 20px; /* 与高管及相关持股变动组件保持一致 */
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

.section-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.toolbar-input {
  width: 240px;
}

@media (max-width: 768px) {
  .toolbar-input { width: 180px; }
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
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
  margin-bottom: 16px;
}

.empty-state p {
  color: #909399;
  font-size: 14px;
  margin: 0;
}

.list-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.executive-overview {
  margin-bottom: 20px;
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
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
}

.card-icon.executives {
  background: linear-gradient(135deg, #409eff, #67c23a);
}

.card-icon.board {
  background: linear-gradient(135deg, #e6a23c, #f56c6c);
}

.card-icon.supervisory {
  background: linear-gradient(135deg, #909399, #606266);
}

.card-icon.independent {
  background: linear-gradient(135deg, #f56c6c, #e6a23c);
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

.executive-tabs {
  margin-top: 20px;
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 6px;
}

.tab-content {
  padding: 20px 0;
}

.executive-detail {
  padding: 20px 0;
}

.resume-detail {
  max-height: 200px;
  overflow-y: auto;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 4px;
  line-height: 1.6;
  color: #606266;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-tabs__nav-wrap) {
  padding: 0 20px;
}

:deep(.el-tabs__content) {
  padding: 0 20px;
}

:deep(.el-descriptions__title) {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
}

:deep(.el-card__body) {
  padding: 20px;
}

.resume-section {
  margin-top: 20px;
}

.resume-label {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid #e4e7ed;
}

.resume-detail {
  max-width: 100%;
  line-height: 1.8;
  color: #303133;
  white-space: pre-wrap;
  word-break: break-word;
  padding: 16px 20px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #409eff;
  font-size: 14px;
  text-align: justify;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: relative;
}

.resume-detail::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, #409eff, transparent);
}

.resume-detail::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, #409eff, transparent);
}
</style>
