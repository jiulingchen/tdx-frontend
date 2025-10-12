<template>
  <div class="related-companies-content">
    <!-- 无数据状态 -->
    <div v-if="!hasData" class="no-data-state">
      <div class="no-data-icon">🏢</div>
      <div class="no-data-title">暂无关联企业经营状况数据</div>
      <div class="no-data-description">
        当前没有关联企业的经营状况信息，这可能是因为：
        <ul>
          <li>该公司没有关联企业</li>
          <li>关联企业信息尚未披露</li>
          <li>数据正在更新中</li>
        </ul>
      </div>
    </div>

    <!-- 有数据状态 -->
    <div v-else class="companies-modules">
        <!-- 关联企业列表 -->
        <div class="companies-module" v-if="data.companies.length > 0">
          <div class="module-title">
            <el-icon class="title-icon"><OfficeBuilding /></el-icon>
            <span>关联企业列表</span>
            <el-tag type="info" size="small" class="count-tag">{{ data.companies.length }}家</el-tag>
          </div>
          <el-table 
            :data="paginatedCompanies" 
            stripe 
            class="companies-table full-width-table" 
            size="small"
          >
            <el-table-column prop="name" label="关联企业名称" min-width="200" show-overflow-tooltip align="center" />
            <el-table-column prop="revenue" label="营业收入(元)" min-width="140" align="center">
              <template #default="{ row }">
                <span class="revenue-text">{{ row.revenue }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="profit" label="净利润(元)" min-width="140" align="center">
              <template #default="{ row }">
                <span class="profit-text">{{ row.profit }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="totalAssets" label="总资产(元)" min-width="140" align="center">
              <template #default="{ row }">
                <span class="assets-text">{{ row.totalAssets || '--' }}</span>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页组件 -->
          <div class="pagination-container" v-if="data.companies.length > pageSize">
            <el-pagination
              v-model:current-page="currentPage"
              :page-size="pageSize"
              :total="data.companies.length"
              :page-sizes="[5, 10, 20, 50]"
              layout="total, sizes, prev, pager, next, jumper"
              background
              class="companies-pagination"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </div>

        <!-- 关联企业总结 -->
        <div class="summary-module" v-if="data.summary">
          <div class="module-title">
            <el-icon class="title-icon"><Document /></el-icon>
            <span>关联企业总结</span>
          </div>
          <div class="summary-content">
            {{ data.summary }}
          </div>
        </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { OfficeBuilding, Document } from '@element-plus/icons-vue'
import type { RelatedCompaniesData } from '@/modules/market/types/businessAnalysisTypes'

// Props
const props = defineProps<{
  data: RelatedCompaniesData
}>()

// 分页相关状态
const currentPage = ref(1)
const pageSize = ref(5) // 默认每页显示5条

// 计算是否有数据
const hasData = computed(() => {
  return (props.data.companies && props.data.companies.length > 0) || 
         (props.data.summary && props.data.summary.trim() !== '')
})

// 计算分页后的数据
const paginatedCompanies = computed(() => {
  if (!props.data.companies || props.data.companies.length === 0) {
    return []
  }
  
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.data.companies.slice(start, end)
})

// 分页事件处理
const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  currentPage.value = 1 // 重置到第一页
}

const handleCurrentChange = (newPage: number) => {
  currentPage.value = newPage
}

// 数据验证函数
const validateData = (data: any) => {
  return data && data.companies && Array.isArray(data.companies) && data.companies.length > 0
}

// 监听数据变化，重置分页
watch(() => props.data.companies, () => {
  currentPage.value = 1
}, { deep: true })
</script>

<style scoped>
.related-companies-content {
  padding: 24px;
}

.companies-modules {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.companies-module,
.summary-module {
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.companies-module:hover,
.summary-module:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  transform: translateY(-1px);
}

.module-title {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 1px solid #dee2e6;
  font-size: 15px;
}

.title-icon {
  color: #f56c6c;
  font-size: 16px;
}

.count-tag {
  margin-left: auto;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  color: #1976d2;
  border: 1px solid #90caf9;
  font-weight: 600;
}

/* 无数据状态样式 */
.no-data-state {
  text-align: center;
  padding: 60px 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  border: 2px dashed #dee2e6;
}

.no-data-icon {
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.6;
}

.no-data-title {
  font-size: 18px;
  font-weight: 600;
  color: #495057;
  margin-bottom: 16px;
}

.no-data-description {
  font-size: 14px;
  color: #6c757d;
  line-height: 1.6;
  max-width: 400px;
  margin: 0 auto;
}

.no-data-description ul {
  text-align: left;
  margin-top: 12px;
  padding-left: 20px;
}

.no-data-description li {
  margin-bottom: 6px;
}

.companies-table {
  width: 100%;
  border-radius: 0 0 12px 12px;
  overflow: hidden;
}

/* 表格样式 */
.full-width-table {
  width: 100% !important;
  border: none !important;
}

.full-width-table :deep(.el-table__body-wrapper) {
  width: 100% !important;
}

.full-width-table :deep(.el-table__header-wrapper) {
  width: 100% !important;
}

.full-width-table :deep(.el-table) {
  width: 100% !important;
  border: none !important;
  border-radius: 0 !important;
}

.full-width-table :deep(.el-table__header) {
  background: #f8f9fa;
  width: 100% !important;
  border: none !important;
}

.full-width-table :deep(.el-table__header th) {
  background: #f8f9fa !important;
  color: #2c3e50 !important;
  font-weight: 600 !important;
  font-size: 14px !important;
  text-align: center !important;
  border-bottom: 2px solid #dee2e6 !important;
  border-right: 1px solid #e9ecef !important;
  padding: 14px 8px !important;
  height: 50px !important;
  vertical-align: middle !important;
}

.full-width-table :deep(.el-table__header th:last-child) {
  border-right: none !important;
}

.full-width-table :deep(.el-table__row:hover) {
  background: #f8f9fa !important;
  transform: scale(1.01);
  transition: all 0.2s ease;
}

.full-width-table :deep(.el-table__row) {
  height: 44px !important;
  transition: all 0.2s ease;
}

.full-width-table :deep(.el-table td) {
  padding: 10px 8px !important;
  height: 44px !important;
  vertical-align: middle !important;
  border-bottom: 1px solid #f1f3f4 !important;
  border-right: 1px solid #f1f3f4 !important;
  background: #ffffff !important;
}

.full-width-table :deep(.el-table td:last-child) {
  border-right: none !important;
}

.full-width-table :deep(.el-table td .cell) {
  font-size: 13px !important;
  color: #495057 !important;
  line-height: 1.4 !important;
  font-weight: 500;
}

.full-width-table :deep(.el-tag) {
  vertical-align: middle;
  border-radius: 6px;
  font-weight: 600;
  font-size: 12px;
  padding: 4px 8px;
  border: none;
}

.revenue-text {
  color: #e67e22;
  font-weight: 700;
  font-size: 13px;
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #ffcc02;
}

.profit-text {
  color: #27ae60;
  font-weight: 700;
  font-size: 13px;
  background: linear-gradient(135deg, #e8f5e8 0%, #d4edda 100%);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #28a745;
}

.assets-text {
  color: #6f42c1;
  font-weight: 700;
  font-size: 13px;
  background: linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #9c27b0;
}

.summary-content {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  background: #f8f9fa;
  padding: 16px;
  border-radius: 0 0 12px 12px;
  border-left: 4px solid #f56c6c;
  margin: 0;
}

/* 分页组件样式 */
.pagination-container {
  padding: 16px 20px;
  background: #f8f9fa;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: center;
  align-items: center;
}

.companies-pagination {
  margin: 0;
}

.companies-pagination :deep(.el-pagination__total) {
  color: #606266;
  font-weight: 500;
  margin-right: 16px;
}

.companies-pagination :deep(.el-pagination__sizes) {
  margin-right: 16px;
}

.companies-pagination :deep(.el-pagination__sizes .el-select .el-input) {
  width: 100px;
}

.companies-pagination :deep(.el-pagination__jump) {
  margin-left: 16px;
  color: #606266;
  font-weight: 500;
}

.companies-pagination :deep(.el-pagination__jump .el-input) {
  width: 50px;
  margin: 0 8px;
}

.companies-pagination :deep(.el-pager li) {
  background: #ffffff;
  border: 1px solid #e4e7ed;
  color: #606266;
  font-weight: 500;
  margin: 0 2px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.companies-pagination :deep(.el-pager li:hover) {
  background: #f56c6c;
  color: #ffffff;
  border-color: #f56c6c;
  transform: translateY(-1px);
}

.companies-pagination :deep(.el-pager li.is-active) {
  background: #f56c6c;
  color: #ffffff;
  border-color: #f56c6c;
  font-weight: 600;
}

.companies-pagination :deep(.btn-prev),
.companies-pagination :deep(.btn-next) {
  background: #ffffff;
  border: 1px solid #e4e7ed;
  color: #606266;
  border-radius: 6px;
  margin: 0 4px;
  transition: all 0.3s ease;
}

.companies-pagination :deep(.btn-prev:hover),
.companies-pagination :deep(.btn-next:hover) {
  background: #f56c6c;
  color: #ffffff;
  border-color: #f56c6c;
  transform: translateY(-1px);
}

.companies-pagination :deep(.btn-prev:disabled),
.companies-pagination :deep(.btn-next:disabled) {
  background: #f5f7fa;
  color: #c0c4cc;
  border-color: #e4e7ed;
  cursor: not-allowed;
  transform: none;
}

@media (max-width: 768px) {
  .section-content {
    padding: 16px;
  }
  
  .companies-modules {
    gap: 16px;
  }
  
  .module-title {
    padding: 12px 16px;
    font-size: 14px;
  }
  
  .pagination-container {
    padding: 12px 16px;
    flex-direction: column;
    gap: 12px;
  }
  
  .companies-pagination {
    width: 100%;
  }
  
  .companies-pagination :deep(.el-pagination) {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .companies-pagination :deep(.el-pagination__total) {
    margin-right: 0;
    margin-bottom: 8px;
    width: 100%;
    text-align: center;
  }
  
  .companies-pagination :deep(.el-pagination__sizes) {
    margin-right: 0;
    margin-bottom: 8px;
  }
  
  .companies-pagination :deep(.el-pagination__jump) {
    margin-left: 0;
    margin-top: 8px;
  }
}
</style>
