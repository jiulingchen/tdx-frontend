/**
 * 因子数据库服务组合式函数
 * 提供因子数据库的查询、浏览、元数据管理等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { FactorLibraryApiService } from '../factorModelApiService'
import type { Factor, FactorClassification } from '../types/factorModelTypes'

export function useFactorDatabase() {
  // 状态
  const loading = ref(false)
  const factors = ref<Factor[]>([])
  const classifications = ref<FactorClassification[]>([])
  const selectedFactor = ref<Factor | null>(null)
  
  // 分页和筛选
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)
  const keyword = ref('')
  const category = ref<string>('')
  const status = ref<'active' | 'inactive' | 'draft' | ''>('')

  // 计算属性
  const filteredFactors = computed(() => {
    let result = factors.value

    // 关键词搜索
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      result = result.filter(f =>
        f.name?.toLowerCase().includes(k) ||
        f.description?.toLowerCase().includes(k) ||
        f.category?.toLowerCase().includes(k) ||
        f.author?.toLowerCase().includes(k)
      )
    }

    // 分类筛选
    if (category.value) {
      result = result.filter(f => f.category === category.value)
    }

    // 状态筛选
    if (status.value) {
      result = result.filter(f => f.status === status.value)
    }

    return result
  })

  // 分页后的因子列表
  const paginatedFactors = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredFactors.value.slice(start, end)
  })

  // 方法
  async function loadFactors() {
    loading.value = true
    try {
      const result = await FactorLibraryApiService.listFactors({
        category: category.value || undefined,
        keyword: keyword.value || undefined,
        page: page.value,
        pageSize: pageSize.value,
        status: status.value || undefined
      })
      factors.value = result.items
      total.value = result.total
    } catch (error: any) {
      console.error('加载因子列表失败:', error)
      ElMessage.error('加载因子列表失败: ' + (error?.message || '未知错误'))
      factors.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  async function loadClassifications() {
    try {
      const result = await FactorLibraryApiService.listClassifications()
      classifications.value = result
    } catch (error: any) {
      console.error('加载因子分类失败:', error)
      ElMessage.error('加载因子分类失败: ' + (error?.message || '未知错误'))
      classifications.value = []
    }
  }

  async function loadFactorInfo(factorName: string) {
    loading.value = true
    try {
      // 从已加载的因子列表中查找
      let factor = factors.value.find(f => f.name === factorName)
      
      // 如果未找到，尝试重新加载因子列表
      if (!factor) {
        await loadFactors()
        factor = factors.value.find(f => f.name === factorName)
      }
      
      if (factor) {
        selectedFactor.value = factor
        return factor
      } else {
        throw new Error(`未找到因子: ${factorName}`)
      }
    } catch (error: any) {
      console.error('加载因子详情失败:', error)
      ElMessage.error('加载因子详情失败: ' + (error?.message || '未知错误'))
      throw error
    } finally {
      loading.value = false
    }
  }

  function resetFilters() {
    keyword.value = ''
    category.value = ''
    status.value = ''
    page.value = 1
  }

  function handlePageChange(newPage: number) {
    page.value = newPage
    loadFactors()
  }

  function handleSizeChange(newSize: number) {
    pageSize.value = newSize
    page.value = 1
    loadFactors()
  }

  function handleSearch() {
    page.value = 1
    loadFactors()
  }

  function handleCategoryChange(newCategory: string) {
    category.value = newCategory
    page.value = 1
    loadFactors()
  }

  function handleStatusChange(newStatus: 'active' | 'inactive' | 'draft' | '') {
    status.value = newStatus
    page.value = 1
    loadFactors()
  }

  return {
    // 状态
    loading,
    factors,
    classifications,
    selectedFactor,
    page,
    pageSize,
    total,
    keyword,
    category,
    status,
    
    // 计算属性
    filteredFactors,
    paginatedFactors,
    
    // 方法
    loadFactors,
    loadClassifications,
    loadFactorInfo,
    resetFilters,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    handleCategoryChange,
    handleStatusChange
  }
}

