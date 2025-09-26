import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'

export interface ConceptItem {
  name: string
  code?: string
  description: string
  importance?: 'high' | 'medium' | 'low'
  category?: string
}

export interface ConceptSectorsTableProps {
  data?: ConceptItem[]
  showExport?: boolean
  autoRefresh?: boolean
  refreshInterval?: number
}

export function useConceptSectorsTable(props: ConceptSectorsTableProps) {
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

  return {
    // 状态
    loading,
    refreshTimer,

    // 计算属性
    conceptData,

    // 方法
    exportData,
    generateCSV,
    refreshData,
    startAutoRefresh,
    stopAutoRefresh
  }
}