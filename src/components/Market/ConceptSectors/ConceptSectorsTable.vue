<template>
  <div class="concept-sectors-table">
    <div class="table-header">
      <h3 class="table-title">概念板块数据</h3>
      <div class="table-actions">
        <el-button 
          v-if="showExport" 
          size="small" 
          @click="exportData"
          :icon="Download"
        >
          导出
        </el-button>
        <el-button 
          size="small" 
          @click="refreshData"
          :loading="loading"
          :icon="Refresh"
        >
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="table-container">
      <div class="table-wrapper">
        <table class="concept-table">
          <thead>
            <tr>
              <th class="concept-name-header">概念名称</th>
              <th class="concept-desc-header">概念解析</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="(item, index) in conceptData" 
              :key="index"
              class="concept-row"
            >
              <td class="concept-name-cell">
                <div class="concept-name-content">
                  <span class="concept-name">{{ item.name }}</span>
                  <el-tag 
                    v-if="item.code" 
                    size="small" 
                    type="info" 
                    class="concept-code"
                  >
                    {{ item.code }}
                  </el-tag>
                </div>
              </td>
              <td class="concept-desc-cell">
                <div class="concept-desc-content">
                  {{ item.description }}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- 空状态 -->
    <div v-if="!conceptData || conceptData.length === 0" class="empty-state">
      <el-icon class="empty-icon"><PriceTag /></el-icon>
      <h4 class="empty-title">暂无概念板块数据</h4>
      <p class="empty-description">当前没有概念板块相关信息</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { PriceTag, Download, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

interface ConceptItem {
  name: string
  code?: string
  description: string
  importance?: 'high' | 'medium' | 'low'
  category?: string
}

interface Props {
  data?: ConceptItem[]
  showExport?: boolean
  autoRefresh?: boolean
  refreshInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  showExport: true,
  autoRefresh: false,
  refreshInterval: 30000
})

// 状态管理
const loading = ref(false)
const refreshTimer = ref<number | null>(null)

// 计算属性
const conceptData = computed(() => {
  if (props.data && props.data.length > 0) {
    return props.data
  }
  
  // 如果没有传入数据，返回空数组而不是示例数据
  return []
})

// 导出数据
const exportData = () => {
  try {
    const csvContent = generateCSV()
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `概念板块数据_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    ElMessage.success('数据导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('数据导出失败')
  }
}

// 生成CSV内容
const generateCSV = () => {
  const headers = ['概念名称', '概念代码', '概念解析', '重要性', '分类']
  const rows = conceptData.value.map(item => [
    item.name,
    item.code || '',
    item.description,
    item.importance || '',
    item.category || ''
  ])
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')
  
  return '\uFEFF' + csvContent // 添加BOM以支持中文
}

// 刷新数据
const refreshData = async () => {
  loading.value = true
  try {
    // 这里可以添加实际的数据刷新逻辑
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('数据刷新成功')
  } catch (error) {
    console.error('刷新失败:', error)
    ElMessage.error('数据刷新失败')
  } finally {
    loading.value = false
  }
}

// 启动自动刷新
const startAutoRefresh = () => {
  if (props.autoRefresh && props.refreshInterval > 0) {
    refreshTimer.value = setInterval(() => {
      refreshData()
    }, props.refreshInterval) as unknown as number
  }
}

// 停止自动刷新
const stopAutoRefresh = () => {
  if (refreshTimer.value) {
    clearInterval(refreshTimer.value)
    refreshTimer.value = null
  }
}

// 生命周期
onMounted(() => {
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.concept-sectors-table {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fafbfc;
  border-bottom: 1px solid #e4e7ed;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.table-actions {
  display: flex;
  gap: 8px;
}

.table-container {
  position: relative;
  overflow-x: auto;
}

.table-wrapper {
  min-width: 100%;
}

.concept-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.concept-table thead th {
  background: #f8f9fa;
  color: #495057;
  font-weight: 600;
  text-align: left;
  padding: 12px 16px;
  border-bottom: 2px solid #e4e7ed;
  font-size: 14px;
}

.concept-name-header {
  width: 200px;
  min-width: 200px;
}

.concept-desc-header {
  width: auto;
}

.concept-row {
  border-bottom: 1px solid #f0f2f5;
  transition: background-color 0.2s ease;
}

.concept-row:hover {
  background-color: #f5f7fa;
}

.concept-row:nth-child(even) {
  background-color: #fafbfc;
}

.concept-row:nth-child(even):hover {
  background-color: #f5f7fa;
}

.concept-name-cell {
  padding: 12px 16px;
  vertical-align: top;
  border-right: 1px solid #f0f2f5;
}

.concept-desc-cell {
  padding: 12px 16px;
  vertical-align: top;
}

.concept-name-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.concept-name {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
  line-height: 1.4;
}

.concept-code {
  align-self: flex-start;
  font-size: 11px;
  height: 20px;
  line-height: 18px;
}

.concept-desc-content {
  color: #606266;
  font-size: 13px;
  line-height: 1.6;
  word-break: break-word;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
}

.empty-title {
  font-size: 16px;
  color: #909399;
  margin: 0;
  font-weight: 500;
}

.empty-description {
  color: #c0c4cc;
  margin: 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .table-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .table-actions {
    align-self: flex-end;
  }
  
  .concept-name-header {
    width: 150px;
    min-width: 150px;
  }
  
  .concept-name-cell,
  .concept-desc-cell {
    padding: 8px 12px;
  }
  
  .concept-name {
    font-size: 13px;
  }
  
  .concept-desc-content {
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .concept-name-header {
    width: 120px;
    min-width: 120px;
  }
  
  .concept-name-cell,
  .concept-desc-cell {
    padding: 6px 8px;
  }
  
  .concept-name {
    font-size: 12px;
  }
  
  .concept-desc-content {
    font-size: 11px;
  }
}
</style>
