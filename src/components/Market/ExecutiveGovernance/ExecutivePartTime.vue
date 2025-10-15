<template>
  <div class="executive-part-time">
    <!-- 优化的头部 -->
    <div class="section-header">
      <div class="header-left">
        <div class="title-section">
          <h3 class="section-title">高管兼职</h3>
          <p class="section-subtitle">Executive Part-time Positions</p>
        </div>
        <div class="summary-stats">
          <div class="stat-item">
            <div class="stat-value">{{ partTimeExecutives.length }}</div>
            <div class="stat-label">兼职高管</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ partTimeCompanies.length }}</div>
            <div class="stat-label">兼职公司</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ totalPositions }}</div>
            <div class="stat-label">兼职职位</div>
          </div>
        </div>
      </div>
      <div class="header-right">
        <div class="toolbar">
          <el-select
            v-model="sortBy"
            size="small"
            placeholder="排序方式"
            class="sort-select"
            style="width: 120px"
          >
            <el-option label="按姓名" value="name" />
            <el-option label="按兼职数" value="positions" />
            <el-option label="按公司" value="company" />
          </el-select>
          <el-input
            v-model="searchKeyword"
            size="small"
            placeholder="搜索高管或公司"
            clearable
            class="search-input"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="!partTimeExecutives || partTimeExecutives.length === 0" class="empty-state">
      <el-icon class="empty-icon"><OfficeBuilding /></el-icon>
      <h4>暂无高管兼职信息</h4>
      <p>当前没有发现高管兼职情况</p>
    </div>

    <!-- 高管兼职列表 -->
    <div v-else class="executives-list">
      <div
        v-for="(group, index) in sortedGroupedExecutives"
        :key="group.name"
        class="executive-group"
      >
        <div class="group-header" @click="toggleGroup(index)">
          <div class="executive-info">
            <div class="executive-name">{{ group.name }}</div>
            <div class="executive-meta">
              <el-tag size="small" type="info">{{ group.positions.length }}个兼职</el-tag>
              <span class="company-count">{{ group.companies.length }}家公司</span>
            </div>
          </div>
          <div class="group-actions">
            <el-icon class="expand-icon" :class="{ 'expanded': expandedGroups.includes(index) }">
              <ArrowDown />
            </el-icon>
          </div>
        </div>

        <div v-show="expandedGroups.includes(index)" class="group-content">
          <div
            v-for="position in group.positions"
            :key="`${position.name}-${position.company}-${position.position}`"
            class="position-card"
          >
            <div class="position-header">
              <div class="position-title">{{ position.position }}</div>
              <div class="position-company">{{ position.company }}</div>
            </div>
            <div class="position-details">
              <div class="detail-item">
                <span class="detail-label">任期：</span>
                <span class="detail-value">{{ position.term || '未提供' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">报酬：</span>
                <span class="detail-value">{{ position.salary || '未提供' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 风险提示 -->
    <div v-if="hasRiskWarning" class="risk-warning">
      <el-alert
        title="兼职风险提示"
        type="warning"
        :closable="false"
        show-icon
      >
        <template #default>
          <p>高管兼职可能带来利益冲突风险，建议关注相关治理情况。</p>
        </template>
      </el-alert>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, OfficeBuilding, ArrowDown } from '@element-plus/icons-vue'

// Props
interface Props {
  data?: any
  rawContent?: string
}

const props = defineProps<Props>()

// 智能解析高管兼职数据
function parseExecutivePartTimeSmart(content: string) {
  if (!content) return []
  
  const normalized = content.replace(/\r\n?/g, '\n').replace(/[\u3000\t]+/g, ' ')
  
  // 1. 首先尝试从【3.高管兼职】章节解析
  if (normalized.includes('【3.高管兼职】')) {
    const sectionMatch = normalized.match(/【3\.高管兼职】[\s\S]*?(?=【\d\.|$)/)
    if (sectionMatch) {
      const partTimeSection = sectionMatch[0]
      
      // 检查是否有表格数据
      if (partTimeSection.includes('┌') && partTimeSection.includes('└')) {
        const tableMatch = partTimeSection.match(/┌[\s\S]*?└/)
        if (tableMatch) {
          const result = parseTableContent(tableMatch[0])
          if (result.length > 0) {
            return result
          }
        }
      }
    }
  }
  
  // 2. 如果【3.高管兼职】没有数据，检查是否有您提供的样例数据格式
  // 查找包含"任职单位名称"和"任职职务"的表格（这是您样例数据的特征）
  const allTables = normalized.match(/┌[\s\S]*?└/g) || []
  
  for (const table of allTables) {
    // 检查是否包含您样例数据的特征列
    if (table.includes('任职单位名称') && table.includes('任职职务')) {
      const result = parseTableContent(table)
      if (result.length > 0) {
        return result
      }
    }
  }
  
  // 3. 全面检查：查找可能遗漏的兼职信息
  const comprehensiveResult = comprehensivePartTimeSearch(normalized)
  if (comprehensiveResult.length > 0) {
    return comprehensiveResult
  }
  
  // 4. 如果都没有找到，返回空数组
  return []
}

// 全面检查兼职信息的函数
function comprehensivePartTimeSearch(content: string) {
  const results = []
  
  // 查找所有表格
  const allTables = content.match(/┌[\s\S]*?└/g) || []
  
  for (let i = 0; i < allTables.length; i++) {
    const table = allTables[i]
    if (!table) continue
    
    // 检查是否包含兼职相关关键词
    const partTimeKeywords = [
      '兼职', '兼任', '外部', '独立非执行董事', '独立董事', '独立监事',
      '教授', '律师', '研究员', '顾问', '董事长', '董事', '总经理', '副总经理',
      '总工程师', '部长', '所长', '特聘教授', '博士生导师', '教授委员会主任', '副部长',
      '综合管理部', '金融发展', '国资国企', '经济学', '审计部'
    ]
    
    const hasPartTimeKeyword = partTimeKeywords.some(keyword => table.includes(keyword))
    
    if (hasPartTimeKeyword) {
      // 检查是否不是本公司高管列表
      const isCompanyExecutiveTable = table.includes('公司职务') || 
                                     (table.includes('姓名') && table.includes('性别') && table.includes('持股'))
      
      if (!isCompanyExecutiveTable) {
        const tableData = parseTableContent(table)
        
        // 过滤出真正的兼职信息
        const filteredData = tableData.filter(item => {
          // 必须有明确的公司名称且不是"本公司"
          const hasValidCompany = item.company && 
                                 item.company.trim() !== '' && 
                                 item.company !== '本公司'
          
          // 必须有兼职相关职务
          const hasPartTimePosition = partTimeKeywords.some(keyword => 
            item.position && item.position.includes(keyword)
          )
          
          return hasValidCompany && hasPartTimePosition
        })
        
        if (filteredData.length > 0) {
          results.push(...filteredData)
        }
      }
    }
  }
  
  // 去重处理
  const uniqueResults = []
  const seen = new Set()
  
  for (const item of results) {
    const key = `${item.name}-${item.company}-${item.position}`
    if (!seen.has(key)) {
      seen.add(key)
      uniqueResults.push(item)
    }
  }
  
  return uniqueResults
}

// 解析表格内容
function parseTableContent(tableContent: string) {
  if (!tableContent) return []
  
  const headerKeywords = ['姓名', '任职单位名称', '任职职务', '任期情况', '是否领取报酬']
  const isDivider = (line: string) => /^\s*[├─┼┴┬]+/.test(line.trim())
  const isHeaderLine = (line: string) => headerKeywords.some(k => line.includes(k))
  
  // 数据行判断：基于【3.高管兼职】表格格式
  const isDataRow = (line: string) => {
    const hasPipe = line.includes('｜')
    const notDivider = !isDivider(line)
    const notHeader = !isHeaderLine(line)
    const hasContent = line.trim().length > 5 // 有实际内容
    
    return hasPipe && notDivider && notHeader && hasContent
  }
  
  const splitCols = (line: string) => {
    // 更精确的列分割，处理表格中的空格和格式
    const cols = line.split('｜').map(s => s.trim())
    // 保留空列，因为空列在表格中有意义（表示该列没有内容）
    return cols
  }
  
  const allLines = tableContent.split('\n')
  const lines = allLines.filter(isDataRow)
  
  if (lines.length === 0) {
    return []
  }
  
  const records: any[] = []
  let lastName = '' // 用于处理姓名为空的行
  
  for (const line of lines) {
    const cols = splitCols(line)
    
    // 预期列: 姓名, 任职单位名称, 任职职务, 任期情况, 是否领取报酬
    if (cols.length >= 4) { // 降低列数要求，适应不同的表格格式
      let name = ''
      let company = ''
      let position = ''
      let term = ''
      let salary = '-'

      // 根据样例数据格式：姓名、任职单位名称、任职职务、任期情况、是否领取报酬
      if (cols.length >= 5) {
        // 样例数据格式：['', '姓名', '任职单位名称', '任职职务', '任期情况', '是否领取报酬', '']
        name = cols[1] || ''           // 第2列：姓名
        company = cols[2] || ''        // 第3列：任职单位名称
        position = cols[3] || ''       // 第4列：任职职务
        term = cols[4] || ''          // 第5列：任期情况
        salary = cols[5] || '-'       // 第6列：是否领取报酬
      } else if (cols.length >= 4) {
        // 简化格式
        name = cols[1] || ''
        company = cols[2] || ''
        position = cols[3] || ''
        term = cols[4] || ''
      } else {
        // 其他格式，尝试智能识别
        for (let i = 0; i < cols.length; i++) {
          const col = cols[i]
          if (col && !name && (col.length <= 4 && !col.includes('公司') && !col.includes('大学') && !col.includes('学院'))) {
            name = col
          } else if (col && !company && (col.includes('公司') || col.includes('大学') || col.includes('学院') || col.includes('集团'))) {
            company = col
          } else if (col && !position && (col.includes('董事') || col.includes('教授') || col.includes('律师') || col.includes('总经理'))) {
            position = col
          } else if (col && !term && (col.includes('至') || col.includes('至今') || col.includes('-') || col.includes('年'))) {
            term = col
          }
        }
      }

      // 如果姓名为空，使用上一行的姓名（处理跨行数据）
      if (!name || name.trim() === '') {
        name = lastName
      } else {
        lastName = name.trim()
      }
      
      // 处理所有兼职信息：包括独立董事、独立监事、独立非执行董事、教授、律师等
      const isPartTimePosition = position && (
        position.includes('独立董事') ||
        position.includes('独立监事') ||
        position.includes('独立非执行董事') ||
        position.includes('教授') ||
        position.includes('律师') ||
        position.includes('董事长') ||
        position.includes('董事') ||
        position.includes('总经理') ||
        position.includes('副总经理') ||
        position.includes('总工程师') ||
        position.includes('部长') ||
        position.includes('所长') ||
        position.includes('特聘教授') ||
        position.includes('博士生导师') ||
        position.includes('教授委员会主任') ||
        position.includes('副部长') ||
        position.includes('综合管理部') ||
        position.includes('金融发展') ||
        position.includes('国资国企') ||
        position.includes('经济学') ||
        position.includes('审计部')
      )
      
      if (isPartTimePosition) {
        // 更宽松的数据验证：只要有姓名和职务就认为是有效记录
        const isValidRecord = name && name.trim() && position && position.trim()

        if (isValidRecord) {
          // 清理数据：移除职务末尾的逗号
          const cleanPosition = position.trim().replace(/，$/, '')

          // 如果公司为空，使用"本公司"作为默认值
          const cleanCompany = company.trim() || '本公司'

          const record = {
            name: name.trim(),
            company: cleanCompany,
            position: cleanPosition,
            term: term.trim(),
            salary: salary.trim(),
            resume: `${name.trim()}在${cleanCompany}担任${cleanPosition}，${term.trim()}`
          }

          records.push(record)
        }
      }
    }
  }
  
  return records
}

// 计算属性
const parsedPartTimeData = computed(() => {
  if (!props.rawContent) {
    return []
  }
  return parseExecutivePartTimeSmart(props.rawContent)
})

const partTimeExecutives = computed(() => {
  // 优先使用智能解析的原始数据
  if (parsedPartTimeData.value.length > 0) {
    return parsedPartTimeData.value
  }
  
  // 如果原始数据为空，返回空数组
  if (!props.rawContent || props.rawContent.length < 100) {
    return []
  }
  
  // 如果智能解析失败，尝试从原始内容中直接提取兼职信息
  if (parsedPartTimeData.value.length === 0) {
    const rawPartTimeData = parseRawContentForPartTime(props.rawContent)
    if (rawPartTimeData.length > 0) {
      return rawPartTimeData
    }
    
    return []
  }
  
  // 如果原始内容包含"无数据"标识，返回空数组
  if (props.rawContent && (props.rawContent.includes('无数据') || props.rawContent.includes('暂无数据'))) {
    return []
  }
  
  // 默认返回空数组
  return []
})

// 从原始内容中直接解析兼职信息的函数
function parseRawContentForPartTime(content: string) {
  if (!content) return []
  
  const normalized = content.replace(/\r\n?/g, '\n').replace(/[\u3000\t]+/g, ' ')
  const records = []
  
  // 查找所有包含独立董事的行
  const lines = normalized.split('\n')
  let lastName = ''
  
  for (const line of lines) {
    if (line.includes('独立董事') && line.includes('｜')) {
      const cols = line.split('｜').map(col => col.trim())
      
      if (cols.length >= 4) {
        let name = cols[1] || ''
        let company = cols[2] || ''
        let position = cols[3] || ''
        let term = cols[4] || ''
        
        // 如果姓名为空，使用上一行的姓名
        if (!name || name.trim() === '') {
          name = lastName
        } else {
          lastName = name.trim()
        }
        
        // 检查是否为独立董事
        if (position && position.includes('独立董事')) {
          const isValidRecord = name && name.trim() && company && company.trim()
          
          if (isValidRecord) {
            const record = {
              name: name.trim(),
              company: company.trim(),
              position: position.trim(),
              term: term.trim(),
              salary: '-',
              resume: `${name.trim()}在${company.trim()}担任${position.trim()}，${term.trim()}`
            }
            
            records.push(record)
          }
        }
      }
    }
  }
  
  return records
}

const searchKeyword = ref('')
const sortBy = ref('name')
const expandedGroups = ref<number[]>([])

// 计算属性
const partTimeCompanies = computed(() => {
  if (!partTimeExecutives.value) return []
  
  const companies = new Set()
  partTimeExecutives.value.forEach(exec => {
    if (exec.company && exec.company !== '本公司') {
      companies.add(exec.company)
    }
  })
  
  return Array.from(companies)
})

const totalPositions = computed(() => {
  return partTimeExecutives.value?.length || 0
})

// 按高管分组
const groupedExecutives = computed(() => {
  if (!partTimeExecutives.value) return []
  
  const groups = new Map()
  
  partTimeExecutives.value.forEach(exec => {
    if (!groups.has(exec.name)) {
      groups.set(exec.name, {
        name: exec.name,
        positions: [],
        companies: new Set()
      })
    }
    
    const group = groups.get(exec.name)
    group.positions.push(exec)
    if (exec.company && exec.company !== '本公司') {
      group.companies.add(exec.company)
    }
  })
  
  return Array.from(groups.values()).map(group => ({
    ...group,
    companies: Array.from(group.companies)
  }))
})

// 搜索和排序
const filteredGroupedExecutives = computed(() => {
  if (!groupedExecutives.value) return []
  
  let filtered = groupedExecutives.value
  
  // 搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(group => 
      group.name.toLowerCase().includes(keyword) ||
      group.companies.some((company: string) => company.toLowerCase().includes(keyword)) ||
      group.positions.some((pos: any) => pos.position.toLowerCase().includes(keyword))
    )
  }
  
  return filtered
})

const sortedGroupedExecutives = computed(() => {
  if (!filteredGroupedExecutives.value) return []
  
  const sorted = [...filteredGroupedExecutives.value]
  
  switch (sortBy.value) {
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'positions':
      return sorted.sort((a, b) => b.positions.length - a.positions.length)
    case 'company':
      return sorted.sort((a, b) => b.companies.length - a.companies.length)
    default:
      return sorted
  }
})

// 方法
const toggleGroup = (index: number) => {
  const expandedIndex = expandedGroups.value.indexOf(index)
  if (expandedIndex > -1) {
    expandedGroups.value.splice(expandedIndex, 1)
  } else {
    expandedGroups.value.push(index)
  }
}

const hasRiskWarning = computed(() => {
  return partTimeExecutives.value && Array.isArray(partTimeExecutives.value) && partTimeExecutives.value.length > 0
})
</script>

<style scoped>
.executive-part-time {
  padding: 20px;
  background: #fff;
  border-radius: 8px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.title-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.section-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.summary-stats {
  display: flex;
  gap: 24px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #3b82f6;
  line-height: 1;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

.header-right {
  display: flex;
  align-items: center;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sort-select {
  width: 120px;
}

.search-input {
  width: 200px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
}

.empty-icon {
  font-size: 48px;
  color: #d1d5db;
  margin-bottom: 16px;
}

.empty-state h4 {
  font-size: 18px;
  font-weight: 500;
  margin: 0 0 8px 0;
  color: #374151;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}

.executives-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.executive-group {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f9fafb;
  cursor: pointer;
  transition: background-color 0.2s;
}

.group-header:hover {
  background: #f3f4f6;
}

.executive-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.executive-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.executive-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.company-count {
  font-size: 14px;
  color: #6b7280;
}

.expand-icon {
  font-size: 16px;
  color: #6b7280;
  transition: transform 0.2s;
}

.expand-icon.expanded {
  transform: rotate(180deg);
}

.group-content {
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
}

.position-card {
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  margin-bottom: 12px;
  background: #fff;
}

.position-card:last-child {
  margin-bottom: 0;
}

.position-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.position-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  flex: 1;
}

.position-company {
  font-size: 14px;
  color: #3b82f6;
  font-weight: 500;
  margin-left: 12px;
}

.position-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detail-item {
  display: flex;
  align-items: center;
  font-size: 14px;
}

.detail-label {
  color: #6b7280;
  min-width: 60px;
}

.detail-value {
  color: #374151;
  font-weight: 500;
}

.risk-warning {
  margin-top: 24px;
}

@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-left {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .summary-stats {
    gap: 16px;
  }
  
  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .search-input {
    width: 100%;
  }
  
  .position-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .position-company {
    margin-left: 0;
  }
}
</style>
