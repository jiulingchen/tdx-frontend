<template>
  <div class="industry-comments-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><Document /></el-icon>
        <div class="header-content">
          <h3 class="header-title">业内点评</h3>
          <span class="header-subtitle">Industry Comments</span>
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
        <el-skeleton :rows="3" animated />
      </div>

      <!-- 空数据状态 -->
      <div v-else-if="!data || data.length === 0" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无业内点评数据"
        />
      </div>

      <!-- 数据展示 -->
      <div v-else class="data-container">
        <div class="comments-list">
          <div 
            v-for="(comment, index) in paginatedData" 
            :key="index"
            class="comment-item"
          >
            <div class="comment-header">
              <div class="comment-date">
                <el-icon><Calendar /></el-icon>
                <span>{{ comment.date }}</span>
              </div>
              <el-tag :type="getSourceType(comment.source)" size="small">
                {{ comment.source }}
              </el-tag>
            </div>
            
            <div class="comment-title">
              <h4>{{ comment.title }}</h4>
            </div>
            
            <div class="comment-content">
              <div v-if="hasTableData(comment.content)" class="content-with-table">
                <div v-for="(section, index) in parseContentSections(comment.content)" :key="index">
                  <div v-if="section.type === 'text'" class="text-section">
                    {{ section.content }}
                  </div>
                  <div v-else-if="section.type === 'table'" class="table-section">
                    <div class="inline-table-container">
                      <table class="inline-table">
                        <thead>
                          <tr>
                            <th v-for="(header, index) in section.headers" :key="index">
                              {{ header }}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(row, rowIndex) in section.data" :key="rowIndex">
                            <td v-for="(header, colIndex) in section.headers" :key="colIndex">
                              {{ row[`col${colIndex}`] || '--' }}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else class="content-text">{{ formatContent(comment.content) }}</div>
            </div>
          </div>
        </div>

        <!-- 分页组件 -->
        <div v-if="data.length > 0" class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[5, 10, 20, 50]"
            :total="data.length"
            layout="total, sizes, prev, pager, next, jumper"
            background
            class="pagination"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTag, ElPagination } from 'element-plus'
import { Document, ArrowDown, Calendar } from '@element-plus/icons-vue'
import type { IndustryCommentsSectionProps } from '../../../modules/market/types/industryCommentsTypes'

// Props
const props = defineProps<IndustryCommentsSectionProps>()

// 分页状态
const currentPage = ref(1)
const pageSize = ref(10)

// 折叠状态管理
const isCollapsed = ref(!props.data || props.data.length === 0)

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化，当没有数据时自动折叠
watch(() => props.data, (newData) => {
  if (!newData || newData.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { immediate: true })

// 分页数据
const paginatedData = computed(() => {
  if (!props.data) return []
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.data.slice(start, end)
})

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 获取来源类型标签样式
const getSourceType = (source: string): 'primary' | 'success' | 'warning' | 'danger' | 'info' => {
  if (!source) return 'info'
  
  if (source.includes('证券时报') || source.includes('证券日报')) {
    return 'primary'
  } else if (source.includes('上海证券报') || source.includes('中国证券报')) {
    return 'success'
  } else if (source.includes('财经') || source.includes('经济')) {
    return 'warning'
  } else {
    return 'info'
  }
}

// 格式化内容
const formatContent = (content: string): string => {
  if (!content) return ''
  
  // 清理多余的空格和换行
  return content
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n')
    .trim()
}

// 检查是否包含表格数据
const hasTableData = (content: string): boolean => {
  if (!content) return false
  return (content.includes('+----------------') || content.includes('大宗交易一览')) && 
         content.includes('|') && 
         (content.includes('成交量') || content.includes('成交金额') || content.includes('营业部'))
}

// 解析内容部分（文本和表格）
const parseContentSections = (content: string) => {
  if (!content) return []
  
  const sections: Array<{type: 'text' | 'table', content?: string, headers?: string[], data?: any[]}> = []
  const lines = content.split('\n')
  
  let currentText = ''
  let inTable = false
  let tableLines: string[] = []
  
  for (const line of lines) {
    const trimmedLine = line.trim()
    
    // 检测表格开始 - 检测包含"大宗交易一览"的行
    if (trimmedLine.includes('大宗交易一览') && !inTable) {
      // 保存之前的文本
      if (currentText.trim()) {
        sections.push({
          type: 'text',
          content: currentText.trim()
        })
        currentText = ''
      }
      inTable = true
      tableLines = [trimmedLine]
    }
    // 检测表格结束 - 检测包含"└"的行或者下一个点评开始
    else if ((trimmedLine.includes('└') || trimmedLine.includes('┌────────┬')) && inTable) {
      if (trimmedLine.includes('└')) {
        tableLines.push(trimmedLine)
      }
      
      // 解析表格
      const tableData = parseTableData(tableLines)
      if (tableData.headers.length > 0) {
        sections.push({
          type: 'table',
          headers: tableData.headers,
          data: tableData.data
        })
      }
      inTable = false
      tableLines = []
      
      // 如果检测到下一个点评开始，需要处理
      if (trimmedLine.includes('┌────────┬')) {
        // 开始新的文本部分
        currentText = trimmedLine + '\n'
      }
    }
    // 表格内容
    else if (inTable) {
      tableLines.push(trimmedLine)
    }
    // 普通文本
    else {
      currentText += line + '\n'
    }
  }
  
  // 保存最后的文本
  if (currentText.trim()) {
    sections.push({
      type: 'text',
      content: currentText.trim()
    })
  }
  
  return sections
}

// 解析表格数据
const parseTableData = (tableLines: string[]) => {
  const headers: string[] = []
  const data: any[] = []
  
  try {
    // 简化表头解析 - 直接使用固定的表头
    headers.push('成交量（万股）', '成交金额（万元）', '成交价格（元）', '相对当日收盘折溢价（%）', '买方营业部', '卖方营业部')
    
    // 查找所有数据行（包含数字的行）
    const dataRows: string[] = []
    let inDataSection = false
    
    for (let i = 0; i < tableLines.length; i++) {
      const line = (tableLines[i] || '').trim()
      
      // 检测数据区域开始 - 支持包含｜符号的格式
      if ((line.includes('|') || line.includes('｜')) && line.match(/\d+\.\d+/) && !line.includes('+')) {
        inDataSection = true
        dataRows.push(line)
      }
      // 检测数据区域结束
      else if (line.includes('+') && inDataSection) {
        break
      }
    }
    
    // 查找所有营业部名称行
    const nameRows: string[] = []
    inDataSection = false
    
    for (let i = 0; i < tableLines.length; i++) {
      const line = (tableLines[i] || '').trim()
      
      // 检测数据区域开始
      if ((line.includes('|') || line.includes('｜')) && line.match(/\d+\.\d+/) && !line.includes('+')) {
        inDataSection = true
      }
      // 检测数据区域结束
      else if (line.includes('+') && inDataSection) {
        break
      }
      // 在数据区域内，查找营业部名称行
      else if (inDataSection && (line.includes('|') || line.includes('｜')) && !line.match(/\d+\.\d+/) && line.includes('营业部')) {
        nameRows.push(line)
      }
    }
    
    // 合并数据行和营业部名称行
    for (let i = 0; i < dataRows.length; i++) {
      const dataRow = dataRows[i] || ''
      const nameRow = nameRows[i] || ''
      
      // 解析数据行 - 支持｜和|两种分隔符
      const dataCells = dataRow.split(/[｜|]/).map(cell => cell.trim()).filter(cell => cell)
      
      // 解析营业部名称行
      const nameCells = nameRow.split(/[｜|]/).map(cell => cell.trim()).filter(cell => cell)
      
      if (dataCells.length >= 5) {
        const rowData: any = {
          col0: dataCells[0] || '--',  // 成交量
          col1: dataCells[1] || '--',  // 成交金额
          col2: dataCells[2] || '--',  // 成交价格
          col3: dataCells[3] || '--',  // 折溢价
          col4: dataCells[4] || '--',  // 买方营业部
          col5: dataCells[5] || '--'   // 卖方营业部
        }
        
        // 合并营业部名称
        if (nameCells.length >= 2) {
          if (nameCells[0] && nameCells[0].includes('营业部')) {
            rowData.col4 = (rowData.col4 || '') + nameCells[0]
          }
          if (nameCells[1] && nameCells[1].includes('营业部')) {
            rowData.col5 = nameCells[1]
          } else if (nameCells[1]) {
            // 如果没有包含"营业部"字样，但存在第二个单元格，也作为卖方营业部
            rowData.col5 = nameCells[1]
          }
        }
        
        // 清理数据
        data.push({
          col0: rowData.col0.replace(/[｜]/g, '').trim(),
          col1: rowData.col1.replace(/[｜]/g, '').trim(),
          col2: rowData.col2.replace(/[｜]/g, '').trim(),
          col3: rowData.col3.replace(/[｜]/g, '').trim(),
          col4: rowData.col4.replace(/[｜]/g, '').trim(),
          col5: rowData.col5.replace(/[｜]/g, '').trim()
        })
      }
    }
    
  } catch (error) {
    console.error('解析表格数据时出错:', error)
  }
  
  return { headers, data }
}

</script>

<style scoped>
.industry-comments-section {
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
  color: #e6a23c;
  background: #fdf6ec;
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
  transition: transform 0.3s ease;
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

.data-container {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.comments-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comment-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  background: #fafafa;
  transition: box-shadow 0.2s ease;
}

.comment-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e0e0e0;
}

.comment-date {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #666;
  font-size: 14px;
}

.comment-title {
  margin-bottom: 16px;
}

.comment-title h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
}

.comment-content {
  margin-bottom: 0;
}

.content-text {
  color: #666;
  line-height: 1.8;
  font-size: 14px;
  text-align: justify;
  white-space: pre-wrap;
  word-break: break-word;
}

.content-with-table {
  color: #666;
  line-height: 1.8;
  font-size: 14px;
}

.text-section {
  margin-bottom: 16px;
  text-align: justify;
  white-space: pre-wrap;
  word-break: break-word;
}

.table-section {
  margin: 16px 0;
}

.inline-table-container {
  overflow-x: auto;
  margin: 12px 0;
  border: 1px solid #e1e6eb;
  border-radius: 6px;
  background: #ffffff;
}

.inline-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  min-width: 600px;
}

.inline-table th {
  background: #f8f9fa;
  color: #495057;
  font-weight: 600;
  padding: 8px 6px;
  text-align: center;
  border-bottom: 1px solid #dee2e6;
  border-right: 1px solid #e9ecef;
  font-size: 11px;
  white-space: nowrap;
}

.inline-table th:last-child {
  border-right: none;
}

.inline-table td {
  padding: 6px 6px;
  border-bottom: 1px solid #f1f3f4;
  border-right: 1px solid #f1f3f4;
  text-align: center;
  vertical-align: middle;
  font-size: 11px;
  line-height: 1.3;
}

.inline-table td:last-child {
  border-right: none;
}

.inline-table tbody tr:hover {
  background-color: #f8f9fa;
}

.inline-table tbody tr:nth-child(even) {
  background-color: #fafbfc;
}

.inline-table tbody tr:nth-child(even):hover {
  background-color: #f1f3f4;
}

/* 特殊列样式 */
.inline-table th:nth-child(5),
.inline-table th:nth-child(6),
.inline-table td:nth-child(5),
.inline-table td:nth-child(6) {
  text-align: left;
  min-width: 120px;
  max-width: 150px;
  word-break: break-word;
}

.inline-table th:nth-child(1),
.inline-table th:nth-child(2),
.inline-table th:nth-child(3),
.inline-table th:nth-child(4),
.inline-table td:nth-child(1),
.inline-table td:nth-child(2),
.inline-table td:nth-child(3),
.inline-table td:nth-child(4) {
  min-width: 80px;
  max-width: 100px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .inline-table-container {
    margin: 8px -10px;
    border-left: none;
    border-right: none;
    border-radius: 0;
  }
  
  .inline-table {
    min-width: 500px;
    font-size: 10px;
  }
  
  .inline-table th,
  .inline-table td {
    padding: 4px 4px;
    font-size: 10px;
  }
  
  .inline-table th:nth-child(5),
  .inline-table th:nth-child(6),
  .inline-table td:nth-child(5),
  .inline-table td:nth-child(6) {
    min-width: 100px;
    max-width: 120px;
  }
  
  .inline-table th:nth-child(1),
  .inline-table th:nth-child(2),
  .inline-table th:nth-child(3),
  .inline-table th:nth-child(4),
  .inline-table td:nth-child(1),
  .inline-table td:nth-child(2),
  .inline-table td:nth-child(3),
  .inline-table td:nth-child(4) {
    min-width: 60px;
    max-width: 80px;
  }
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.pagination {
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .data-container {
    padding: 16px;
  }
  
  .comment-item {
    padding: 16px;
  }
  
  .comment-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .comment-title h4 {
    font-size: 15px;
  }
  
  .content-text {
    font-size: 13px;
  }
}
</style>
