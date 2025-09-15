<template>
  <el-card class="related-companies-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><OfficeBuilding /></el-icon>
          <div class="header-content">
            <h3 class="header-title">关联企业</h3>
            <span class="header-subtitle" v-if="parsedCompanies.length > 0">
              共 {{ parsedCompanies.length }} 家企业
            </span>
          </div>
        </div>
        <div class="header-actions" v-if="parsedCompanies.length > 0">
          <el-button 
            size="small" 
            type="primary" 
            plain 
            @click="resetFilters"
            class="action-btn"
          >
            <el-icon><Refresh /></el-icon>
            重置筛选
          </el-button>
        </div>
      </div>
    </template>
    
    <div class="card-content">
      <!-- 搜索和筛选区域 -->
      <div class="controls-section" v-if="parsedCompanies.length > 0">
        <div class="controls-row">
          <div class="search-group">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索企业名称或业务..."
              class="search-input"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
          <div class="filter-group">
            <el-select 
              v-model="selectedRelationType" 
              placeholder="关联关系" 
              clearable 
              class="filter-select"
            >
              <el-option label="全部" value="" />
              <el-option label="控股股东" value="控股" />
              <el-option label="子公司" value="子" />
              <el-option label="参股公司" value="参股" />
              <el-option label="关联公司" value="关联" />
            </el-select>
          </div>
          <div class="stats-group">
            <el-tag type="info" effect="light" class="stats-tag">
              {{ filteredCompanies.length }} 条结果
            </el-tag>
          </div>
        </div>
      </div>

      <!-- 无数据状态 -->
      <div v-if="parsedCompanies.length === 0" class="empty-state">
        <div class="empty-content">
          <el-icon class="empty-icon"><OfficeBuilding /></el-icon>
          <h4 class="empty-title">暂无关联企业数据</h4>
          <p class="empty-description">当前公司还没有关联企业信息</p>
        </div>
      </div>

      <!-- 数据表格 -->
      <div v-else class="table-container">
        <el-table 
          :data="filteredPaginatedCompanies" 
          class="data-table"
          :header-cell-style="headerCellStyle"
          :row-style="rowStyle"
        >
          <el-table-column prop="date" label="截止日期" width="110" align="center">
            <template #default="{ row }">
              <div class="date-cell">
                <span class="date-text">{{ formatDate(row.date) }}</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="name" label="关联方名称" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">
              <div class="company-cell">
                <div class="company-avatar">
                  <el-icon class="company-icon"><OfficeBuilding /></el-icon>
                </div>
                <div class="company-info">
                  <div class="company-name">{{ row.name }}</div>
                  <div class="company-type" v-if="getCompanyType(row.name)">{{ getCompanyType(row.name) }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="relationship" label="关联关系" width="140" align="center">
            <template #default="{ row }">
              <el-tag 
                :type="getTagType(row.relationship)" 
                class="relation-tag"
                size="small"
              >
                {{ row.relationship }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="ownership" label="持股比例" width="100" align="center">
            <template #default="{ row }">
              <div class="ownership-cell">
                <span class="ownership-value" v-if="row.ownership">{{ row.ownership }}%</span>
                <span class="empty-value" v-else>-</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="investBegin" label="期初投资" width="120" align="right">
            <template #default="{ row }">
              <div class="money-cell">
                <span class="money-text" v-if="row.investBegin && row.investBegin !== '-'">{{ formatMoney(row.investBegin) }}</span>
                <span class="empty-value" v-else>-</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="investEnd" label="期末投资" width="120" align="right">
            <template #default="{ row }">
              <div class="money-cell">
                <span class="money-text" v-if="row.investEnd && row.investEnd !== '-'">{{ formatMoney(row.investEnd) }}</span>
                <span class="empty-value" v-else>-</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="business" label="主营业务" min-width="250" show-overflow-tooltip>
            <template #default="{ row }">
              <div class="business-cell">
                <span class="business-text">{{ row.business || '暂无业务信息' }}</span>
              </div>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页器 -->
        <div class="pagination-section" v-if="filteredCompanies.length > pageSize">
          <div class="pagination-info">
            <span>共 {{ filteredCompanies.length }} 条记录，当前显示第 {{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, filteredCompanies.length) }} 条</span>
          </div>
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="filteredCompanies.length"
            layout="sizes, prev, pager, next"
            class="pagination"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { 
  OfficeBuilding,
  Search, 
  Refresh
} from '@element-plus/icons-vue'
import type { RelatedCompany } from '../../../modules/market/companyProfile'

interface Props {
  companies?: RelatedCompany[]
  relatedSectionPreview?: string
  rawContent?: string
}

const props = withDefaults(defineProps<Props>(), {
  companies: () => [],
  relatedSectionPreview: '',
  rawContent: ''
})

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
      (company.business || "").toLowerCase().includes(keyword)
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
  if (relationship.includes('控股') || relationship.includes('股东')) {
    return 'danger'
  } else if (relationship.includes('子')) {
    return 'success'
  } else if (relationship.includes('参股') || relationship.includes('投资')) {
    return 'warning'
  } else if (relationship.includes('关联')) {
    return 'info'
  }
  return ''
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
</script>

<style scoped>
.related-companies-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.related-companies-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f2f5;
  background: #fafbfc;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #f0f9ff;
  padding: 8px;
  border-radius: 6px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
  font-weight: 400;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  border-radius: 6px;
  font-size: 12px;
  padding: 6px 12px;
}

.card-content {
  padding: 20px;
}

.controls-section {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.controls-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-group {
  flex: 1;
  max-width: 300px;
}

.filter-group {
  min-width: 140px;
}

.stats-group {
  flex-shrink: 0;
}

.search-input,
.filter-select {
  width: 100%;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
}

.search-input :deep(.el-input__wrapper:hover) {
  border-color: #c0c4cc;
}

.search-input :deep(.el-input__wrapper.is-focus) {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.filter-select :deep(.el-input__wrapper) {
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
}

.stats-tag {
  border-radius: 4px;
  font-size: 12px;
  padding: 4px 8px;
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

.table-container {
  background: #ffffff;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #e4e7ed;
}

.data-table {
  width: 100%;
}

.data-table :deep(.el-table__body tr:hover > td) {
  background-color: #f5f7fa !important;
}

.data-table :deep(.el-table__body tr) {
  transition: all 0.2s ease;
}

.data-table :deep(.el-table td) {
  padding: 12px 8px;
  border-bottom: 1px solid #f0f2f5;
}

/* 单元格样式 */
.date-cell {
  display: flex;
  align-items: center;
  justify-content: center;
}

.date-text {
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  color: #606266;
  font-size: 12px;
  font-weight: 500;
}

.company-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.company-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: #f0f9ff;
  border-radius: 6px;
  flex-shrink: 0;
}

.company-icon {
  color: #409eff;
  font-size: 16px;
}

.company-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.company-name {
  font-weight: 500;
  color: #303133;
  font-size: 14px;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.company-type {
  font-size: 11px;
  color: #909399;
  background: #f5f7fa;
  padding: 1px 4px;
  border-radius: 3px;
  width: fit-content;
}

.relation-tag {
  font-weight: 500;
  border-radius: 4px;
  font-size: 12px;
  padding: 4px 8px;
}

.ownership-cell {
  display: flex;
  align-items: center;
  justify-content: center;
}

.ownership-value {
  font-weight: 600;
  color: #303133;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 13px;
}

.money-cell {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.money-text {
  font-weight: 500;
  color: #303133;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 12px;
}

.business-cell {
  display: flex;
  align-items: center;
}

.business-text {
  color: #606266;
  line-height: 1.4;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-value {
  color: #c0c4cc;
  font-style: italic;
  font-size: 12px;
}

.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-top: 1px solid #f0f2f5;
  background: #fafbfc;
}

.pagination-info {
  color: #909399;
  font-size: 13px;
}

.pagination {
  --el-pagination-bg-color: transparent;
  --el-pagination-text-color: #606266;
  --el-pagination-button-color: #606266;
  --el-pagination-hover-color: #409eff;
}

.pagination :deep(.el-pagination__sizes) {
  margin-right: 16px;
}

.pagination :deep(.el-select .el-input__wrapper) {
  border-radius: 4px;
  border: 1px solid #dcdfe6;
}

.pagination :deep(.btn-prev),
.pagination :deep(.btn-next),
.pagination :deep(.el-pager li) {
  border-radius: 4px;
  margin: 0 2px;
  transition: all 0.2s ease;
  font-size: 13px;
}

.pagination :deep(.btn-prev:hover),
.pagination :deep(.btn-next:hover),
.pagination :deep(.el-pager li:hover) {
  background-color: #f0f9ff;
  color: #409eff;
}

.pagination :deep(.el-pager li.is-active) {
  background-color: #409eff;
  color: white;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .header-left {
    width: 100%;
  }
  
  .controls-row {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .search-group {
    max-width: 100%;
  }
  
  .pagination-section {
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }
  
  .data-table :deep(.el-table__body tr) {
    height: auto;
  }
  
  .data-table :deep(.el-table td) {
    padding: 8px 4px;
  }
  
  .company-cell {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
  
  .company-avatar {
    width: 28px;
    height: 28px;
  }
}
</style>
