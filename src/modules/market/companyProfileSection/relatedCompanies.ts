import { computed, ref } from 'vue'
import type { RelatedCompany } from '@/modules/market/companyProfile'

export interface RelatedCompaniesProps {
  companies?: RelatedCompany[]
  relatedSectionPreview?: string
  rawContent?: string
}

export function useRelatedCompanies(props: RelatedCompaniesProps) {
  // 搜索和筛选
  const searchKeyword = ref('')
  const selectedRelationType = ref('')

  // 分页
  const currentPage = ref(1)
  const pageSize = ref(10)

  const handleSizeChange = (val: number) => {
    pageSize.value = val
    currentPage.value = 1
  }

  const handleCurrentChange = (val: number) => {
    currentPage.value = val
  }

  // 重置筛选
  const resetFilters = () => {
    searchKeyword.value = ''
    selectedRelationType.value = ''
    currentPage.value = 1
  }

  // 数据处理
  const parsedCompanies = computed(() => {
    if (props.companies && props.companies.length > 0) {
      return props.companies
    }
    return []
  })

  // 筛选后的数据
  const filteredCompanies = computed(() => {
    let filtered = [...parsedCompanies.value]

    // 搜索筛选
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      filtered = filtered.filter(company =>
        company.name.toLowerCase().includes(keyword) ||
        (company.description || "").toLowerCase().includes(keyword)
      )
    }

    // 关联关系筛选
    if (selectedRelationType.value) {
      filtered = filtered.filter(company =>
        company.relationship.includes(selectedRelationType.value)
      )
    }

    return filtered
  })

  // 分页后的数据
  const filteredPaginatedCompanies = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredCompanies.value.slice(start, end)
  })

  // 表格样式
  const headerCellStyle = {
    background: '#fafbfc',
    color: '#606266',
    fontWeight: '600',
    fontSize: '13px',
    borderBottom: '1px solid #e4e7ed',
    padding: '12px 8px'
  }

  const rowStyle = {
    height: '56px',
    transition: 'all 0.2s ease'
  }

  // 工具函数
  const formatDate = (date: string) => {
    if (!date) return '-'
    return date.replace(/[./]/g, '-')
  }

  const formatMoney = (money: string) => {
    if (!money || money === '-') return '-'
    const num = parseFloat(money.replace(/[^\d.]/g, ''))
    if (isNaN(num)) return money
    return num.toLocaleString('zh-CN') + '元'
  }

  const getTagType = (relationship: string): string => {
    if (!relationship || relationship.trim() === '') return 'info'
    if (relationship.includes('控股') || relationship.includes('股东')) {
      return 'danger'
    } else if (relationship.includes('子')) {
      return 'success'
    } else if (relationship.includes('参股') || relationship.includes('投资')) {
      return 'warning'
    } else if (relationship.includes('关联')) {
      return 'info'
    }
    return 'info'
  }

  const getCompanyType = (name: string): string => {
    if (name.includes('有限') || name.includes('股份')) {
      return '企业'
    } else if (name.includes('集团')) {
      return '集团'
    } else if (name.includes('投资')) {
      return '投资'
    }
    return ''
  }

  return {
    // 响应式数据
    searchKeyword,
    selectedRelationType,
    currentPage,
    pageSize,

    // 计算属性
    parsedCompanies,
    filteredCompanies,
    filteredPaginatedCompanies,

    // 表格样式
    headerCellStyle,
    rowStyle,

    // 方法
    handleSizeChange,
    handleCurrentChange,
    resetFilters,
    formatDate,
    formatMoney,
    getTagType,
    getCompanyType
  }
}