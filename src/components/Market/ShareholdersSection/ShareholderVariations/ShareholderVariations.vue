<template>
  <div class="shareholder-variations">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-content">
          <h3 class="header-title">股东变化</h3>
          <span class="header-subtitle">Shareholder Variations</span>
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
        <el-skeleton :rows="4" animated />
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-container">
        <el-empty 
          :image-size="60" 
          description="获取股东变化数据失败"
        >
          <template #description>
            <p class="error-message">{{ error }}</p>
          </template>
        </el-empty>
      </div>

      <!-- 空数据状态 -->
      <div v-else-if="isEmpty" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无股东变化数据"
        />
      </div>

      <!-- 数据展示 -->
      <div v-else-if="data" class="data-container">
        <!-- 变化列表 -->
        <div class="table-container">
          <el-table 
            :data="paginatedData" 
            stripe 
            border
            class="shareholder-variations-table"
            empty-text="暂无股东变化数据"
          >
            <el-table-column 
              prop="shareholderName" 
              label="股东名称" 
              min-width="120"
              show-overflow-tooltip
              header-align="center"
              align="left"
            >
            </el-table-column>
          
            <el-table-column 
              prop="variationAmount" 
              label="持股数(股)" 
              min-width="100"
              header-align="center"
              align="right"
            >
            </el-table-column>
          
            <el-table-column 
              prop="variationRatio" 
              label="占流通股比(%)" 
              min-width="100"
              header-align="center"
              align="right"
            >
            </el-table-column>
          
            <el-table-column 
              prop="shareholderType" 
              label="股东性质" 
              min-width="80"
              header-align="center"
              align="center"
            >
            </el-table-column>
          
            <el-table-column 
              prop="variationReason" 
              label="增减情况(股)" 
              min-width="120"
              header-align="center"
              align="center"
            >
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页组件 -->
        <div v-if="data && data.variations.length > 0" class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="data.variations.length"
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
import { computed, onMounted, ref, watch } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTable, ElTableColumn, ElPagination } from 'element-plus'
import { TrendCharts, ArrowDown } from '@element-plus/icons-vue'
import { useShareholderVariations } from '../../../../modules/market/shareholderVariations'
import type { ShareholderVariationsProps } from '../../../../modules/market/types/shareholderVariationsTypes'

// Props
const props = defineProps<ShareholderVariationsProps>()

// 使用股东变化数据
const { loading, error, data, hasData, isEmpty, fetchData } = useShareholderVariations(props)

// 折叠状态 - 初始时根据数据状态决定是否折叠
const isCollapsed = ref(isEmpty.value)

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化，当没有数据时默认折叠
watch(() => isEmpty.value, (newIsEmpty) => {
  if (newIsEmpty) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
})

// 分页相关数据
const currentPage = ref(1)
const pageSize = ref(20)

// 计算分页后的数据
const paginatedData = computed(() => {
  if (!data.value || !data.value.variations) {
    return []
  }
  
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return data.value.variations.slice(start, end)
})

// 分页事件处理
const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  currentPage.value = 1 // 重置到第一页
}

const handleCurrentChange = (newPage: number) => {
  currentPage.value = newPage
}

// 表格样式
const headerCellStyle = {
  background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
  color: '#495057',
  fontWeight: '700',
  fontSize: '14px',
  textAlign: 'center',
  borderBottom: '2px solid #dee2e6'
}

const cellStyle = {
  fontSize: '13px',
  color: '#495057',
  padding: '16px 12px',
  borderBottom: '1px solid #f1f3f4'
}

// 获取变化类型标签样式
const getVariationTypeTag = (type: string) => {
  switch (type) {
    case '新增':
    case '新进':
      return 'success'
    case '退出':
      return 'danger'
    case '增持':
      return 'success'
    case '减持':
      return 'warning'
    case '未变':
      return 'info'
    default:
      return 'info'
  }
}

// 获取股东性质标签样式

// 组件挂载时获取数据
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.shareholder-variations {
  background: #ffffff;
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 20px;
}

.shareholder-variations::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.9);
  background: rgba(250, 252, 255, 0.7);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: rgba(240, 247, 255, 0.9);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-icon {
  font-size: 24px;
  color: #409eff;
  background: linear-gradient(135deg, rgba(64, 158, 255, 0.15), rgba(54, 217, 255, 0.15));
  border-radius: 12px;
  padding: 12px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.2);
  transition: all 0.3s ease;
}

.header-icon:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
}

.header-title {
  font-size: 22px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #2c3e50, #409eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.collapse-icon {
  font-size: 16px;
  color: #909399;
  transition: transform 0.3s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.loading-container,
.error-container,
.empty-container {
  padding: 20px;
}

.error-message {
  color: #f56c6c;
  margin-bottom: 12px;
}

.data-container {
  padding: 24px;
}

.table-container {
  overflow-x: auto;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background: #ffffff;
}

.shareholder-variations-table {
  width: 100%;
  min-width: 800px;
  border-radius: 12px;
  overflow: hidden;
}

/* 表格样式优化 */
.shareholder-variations-table :deep(.el-table__header-wrapper) {
  border-radius: 12px 12px 0 0;
}

.shareholder-variations-table :deep(.el-table__header) {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.shareholder-variations-table :deep(.el-table__header th) {
  background: transparent !important;
  border-bottom: 2px solid #dee2e6;
  font-weight: 600;
  font-size: 14px;
  color: #495057;
  padding: 16px 12px;
}

.shareholder-variations-table :deep(.el-table__body) {
  background: #ffffff;
}

.shareholder-variations-table :deep(.el-table__row) {
  transition: all 0.3s ease;
}

.shareholder-variations-table :deep(.el-table__row:hover) {
  background: linear-gradient(135deg, #f8f9ff 0%, #e3f2fd 100%) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.shareholder-variations-table :deep(.el-table__row td) {
  border-bottom: 1px solid #f1f3f4;
  padding: 14px 12px;
  font-size: 13px;
  color: #495057;
}

.shareholder-variations-table :deep(.el-table__row--striped td) {
  background: #fafbfc;
}

.shareholder-variations-table :deep(.el-table__row--striped:hover td) {
  background: transparent !important;
}

/* 股东名称列特殊样式 */
.shareholder-variations-table :deep(.el-table__body tr td:first-child) {
  font-weight: 500;
  color: #2c3e50;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
}

/* 数值列样式 */
.shareholder-variations-table :deep(.el-table__body tr td:not(:first-child)) {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  font-weight: 500;
  color: #1a73e8;
}

/* 表格边框优化 */
.shareholder-variations-table :deep(.el-table__border-left-patch) {
  border-left: none;
}

.shareholder-variations-table :deep(.el-table__border-bottom-patch) {
  border-bottom: none;
}

.shareholder-variations-table :deep(.el-table__border-right-patch) {
  border-right: none;
}

/* 分页组件样式 */
.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px 0;
  margin-top: 12px;
}

.pagination {
  background: #ffffff;
  border-radius: 6px;
  padding: 8px 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e0e0e0;
}

/* 分页组件内部样式 */
.pagination :deep(.el-pagination__total) {
  color: #666;
  font-weight: 500;
  font-size: 14px;
}

.pagination :deep(.el-pagination__sizes) {
  margin: 0 12px;
}

.pagination :deep(.el-pagination__sizes .el-select) {
  width: 80px;
}

.pagination :deep(.el-pager li) {
  background: #ffffff;
  border: 1px solid #e0e0e0;
  color: #666;
  font-weight: 500;
  border-radius: 4px;
  margin: 0 2px;
  transition: all 0.2s ease;
}

.pagination :deep(.el-pager li:hover) {
  background: #409eff;
  color: #ffffff;
  border-color: #409eff;
}

.pagination :deep(.el-pager li.is-active) {
  background: #409eff;
  color: #ffffff;
  border-color: #409eff;
}

.pagination :deep(.btn-prev),
.pagination :deep(.btn-next) {
  background: #ffffff;
  border: 1px solid #e0e0e0;
  color: #666;
  border-radius: 4px;
  margin: 0 4px;
  transition: all 0.2s ease;
}

.pagination :deep(.btn-prev:hover),
.pagination :deep(.btn-next:hover) {
  background: #409eff;
  color: #ffffff;
  border-color: #409eff;
}

.pagination :deep(.el-pagination__jump) {
  color: #666;
  font-weight: 500;
  margin-left: 12px;
}

.pagination :deep(.el-pagination__jump .el-input__inner) {
  background: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  color: #666;
  font-weight: 500;
  width: 50px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .variations-table {
    font-size: 12px;
  }
  
  .pagination-container {
    padding: 16px 0;
  }
  
  .pagination {
    padding: 8px 12px;
  }
  
  .pagination :deep(.el-pagination__sizes) {
    margin: 0 8px;
  }
  
  .pagination :deep(.el-pagination__jump) {
    margin-left: 8px;
  }
}

/* 行样式 */
.shareholder-variations-table :deep(.even-row) {
  background: #ffffff;
}

.shareholder-variations-table :deep(.odd-row) {
  background: #fafafa;
}

.shareholder-variations-table :deep(.even-row:hover),
.shareholder-variations-table :deep(.odd-row:hover) {
  background: #f5f5f5 !important;
}

/* 表格容器 */
.table-container {
  overflow-x: auto;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  background: #ffffff;
}

.shareholder-variations-table {
  width: 100%;
  min-width: 520px;
  border-radius: 8px;
  overflow: hidden;
}

/* 表头样式 */
.shareholder-variations-table :deep(.el-table__header) {
  background: #fafafa;
}

.shareholder-variations-table :deep(.el-table__header th) {
  background: transparent !important;
  border-bottom: 1px solid #e0e0e0;
  font-weight: 500;
  font-size: 14px;
  color: #333;
  padding: 12px 8px;
}

/* 表格边框优化 */
.shareholder-variations-table :deep(.el-table__border-left-patch),
.shareholder-variations-table :deep(.el-table__border-bottom-patch),
.shareholder-variations-table :deep(.el-table__border-right-patch) {
  display: none;
}

.shareholder-variations-table :deep(.el-table td) {
  border-bottom: 1px solid #f0f0f0;
  padding: 12px 8px;
  font-size: 14px;
  color: #333;
}

/* 空数据样式 */
.shareholder-variations-table :deep(.el-table__empty-block) {
  background: #fafafa;
  border-radius: 8px;
  margin: 20px;
}

.shareholder-variations-table :deep(.el-table__empty-text) {
  color: #666;
  font-size: 14px;
  font-weight: 500;
}
</style>
