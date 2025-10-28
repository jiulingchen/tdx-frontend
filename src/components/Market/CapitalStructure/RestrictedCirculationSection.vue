<template>
  <div class="restricted-circulation-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><Lock /></el-icon>
        <div class="header-content">
          <h3 class="header-title">限售流通</h3>
          <span class="header-subtitle">Restricted Circulation</span>
        </div>
      </div>
      <div class="header-right">
        <span v-if="processedData && processedData.length > 0" class="data-count">共 {{ processedData.length }} 条记录</span>
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div class="section-content" v-show="!isCollapsed">
      <el-skeleton v-if="loading" :rows="3" animated />
      <el-empty v-else-if="!processedData || processedData.length === 0" description="暂无限售流通数据" />
      <div v-else class="table-container">
        <el-table
          :data="paginatedData"
          style="width: 100%"
          border
          class="restricted-circulation-table"
          stripe
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '12px 8px' }"
        >
          <el-table-column prop="shareholder" label="股东名称" min-width="200">
            <template #default="{ row }">
              <div class="shareholder-cell" :title="row.shareholder">
                {{ row.shareholder }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="releaseDate"
            label="流通日期"
            min-width="120"
            show-overflow-tooltip
            :header-align="'center'"
            :align="'center'"
          />
          <el-table-column
            prop="newlyAvailable"
            label="新增可售股数(股)"
            min-width="160"
            show-overflow-tooltip
            :header-align="'center'"
            :align="'center'"
          />
          <el-table-column
            prop="restrictionType"
            label="限售类别"
            min-width="140"
            show-overflow-tooltip
            :header-align="'center'"
            :align="'center'"
          />
          <el-table-column
            prop="restrictionReason"
            label="限售条件说明"
            show-overflow-tooltip
            min-width="200"
            :header-align="'center'"
            :align="'left'"
          />
        </el-table>

        <!-- 分页组件 -->
        <div class="pagination-container" v-if="processedData.length > pageSize">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[5, 10, 20, 50]"
            :total="processedData.length"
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
import { Lock, ArrowDown } from '@element-plus/icons-vue'

const props = defineProps<{
  data?: {
    data: Array<{
      shareholder: string
      releaseDate: string
      newlyAvailable: string
      restrictionType: string
      restrictionReason: string
    }>
  } | null
  loading?: boolean
}>()

// 折叠状态 - 初始时根据数据状态决定是否折叠
const isCollapsed = ref(!props.data || !props.data.data || props.data.data.length === 0)

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 分页相关状态
const currentPage = ref(1)
const pageSize = ref(10)

// 处理数据，清除特殊字符
const processedData = computed(() => {
  if (!props.data || !props.data.data || props.data.data.length === 0) {
    return []
  }

  const result = props.data.data.map(row => {
    const cleanedRow: any = {}
    for (const key in row) {
      if (typeof row[key as keyof typeof row] === 'string') {
        // 使用更宽松的字符过滤方法
        let cleanedValue = row[key as keyof typeof row];

        // 只清除真正有害的特殊字符
        cleanedValue = cleanedValue.replace(/\uE000/g, '');  // Unicode私有区字符
        cleanedValue = cleanedValue.replace(/[\u2000-\u206F\u2E00-\u2E7F\uFFF0-\uFFFF]/g, ''); // 其他不可见字符
        cleanedValue = cleanedValue.replace(/\s+/g, ' ');    // 多余空格
        cleanedValue = cleanedValue.trim();                  // 首尾空格

        // 处理空值情况
        if (cleanedValue === '') {
          cleanedValue = '-';
        }

        // 保留更多字符，包括中文、英文、数字、常用标点符号
        // 不进行过于严格的过滤，避免丢失重要信息
        cleanedValue = cleanedValue.replace(/[^\u4e00-\u9fa5\w\d\s.,\-()%万]/g, '');

        // 再次清理可能残留的特殊字符
        cleanedValue = cleanedValue.replace(/\uE000/g, '');
        cleanedValue = cleanedValue.replace(/\s+/g, ' ').trim();

        cleanedRow[key] = cleanedValue || '-';
      } else {
        cleanedRow[key] = row[key as keyof typeof row];
      }
    }
    return cleanedRow;
  })

  return result;
})

// 分页数据
const paginatedData = computed(() => {
  if (!processedData.value || processedData.value.length === 0) {
    return []
  }

  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return processedData.value.slice(start, end)
})

// 分页事件处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1 // 重置到第一页
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 监听数据变化，当没有数据时默认折叠
watch(() => props.data, (newData) => {
  if (!newData || !newData.data || newData.data.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { deep: true })

</script>

<style scoped>
.restricted-circulation-section {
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

.restricted-circulation-section::before {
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
  background: rgba(240, 242, 247, 0.8);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.data-count {
  font-size: 14px;
  color: #606266;
  background: rgba(64, 158, 255, 0.1);
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid rgba(64, 158, 255, 0.2);
  font-weight: 500;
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

.collapse-icon {
  font-size: 18px;
  color: #666;
  transition: transform 0.2s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.section-content {
  padding: 24px;
}

.table-container {
  overflow-x: auto;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background: #ffffff;
}

.restricted-circulation-table {
  width: 100%;
  min-width: 800px;
  border-radius: 12px;
  overflow: hidden;
}

.shareholder-cell {
  word-wrap: break-word;
  word-break: break-all;
  white-space: normal;
  line-height: 1.4;
  padding: 4px 0;
  max-height: none;
  overflow: visible;
  font-weight: 500;
  color: #2c3e50;
}

/* 表格样式优化 */
.restricted-circulation-table :deep(.el-table__header-wrapper) {
  border-radius: 12px 12px 0 0;
}

.restricted-circulation-table :deep(.el-table__header) {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.restricted-circulation-table :deep(.el-table__header th) {
  background: transparent !important;
  border-bottom: 2px solid #dee2e6;
  font-weight: 600;
  font-size: 14px;
  color: #495057;
  padding: 16px 12px;
}

.restricted-circulation-table :deep(.el-table__body) {
  background: #ffffff;
}

.restricted-circulation-table :deep(.el-table__row) {
  transition: all 0.3s ease;
}

.restricted-circulation-table :deep(.el-table__row:hover) {
  background: linear-gradient(135deg, #f8f9ff 0%, #e3f2fd 100%) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.restricted-circulation-table :deep(.el-table__row td) {
  border-bottom: 1px solid #f1f3f4;
  padding: 14px 12px;
  font-size: 13px;
  color: #495057;
}

.restricted-circulation-table :deep(.el-table__row--striped td) {
  background: #fafbfc;
}

.restricted-circulation-table :deep(.el-table__row--striped:hover td) {
  background: transparent !important;
}

/* 股东名称列特殊样式 */
.restricted-circulation-table :deep(.el-table__body tr td:first-child) {
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
}

/* 数值列样式 */
.restricted-circulation-table :deep(.el-table__body tr td:nth-child(3)) {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  font-weight: 500;
  color: #1a73e8;
}

/* 限售类别列样式 */
.restricted-circulation-table :deep(.el-table__body tr td:nth-child(4)) {
  color: #dc3545;
  font-weight: 500;
}

/* 限售条件说明列样式 */
.restricted-circulation-table :deep(.el-table__body tr td:last-child) {
  color: #6c757d;
  font-style: italic;
}

/* 表格边框优化 */
.restricted-circulation-table :deep(.el-table__border-left-patch) {
  border-left: none;
}

.restricted-circulation-table :deep(.el-table__border-bottom-patch) {
  border-bottom: none;
}

.restricted-circulation-table :deep(.el-table__border-right-patch) {
  border-right: none;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding: 16px 0;
}

.pagination {
  --el-pagination-bg-color: #ffffff;
  --el-pagination-text-color: #606266;
  --el-pagination-border-radius: 8px;
  --el-pagination-button-bg-color: #ffffff;
  --el-pagination-button-color: #606266;
  --el-pagination-button-disabled-bg-color: #f5f7fa;
  --el-pagination-button-disabled-color: #c0c4cc;
  --el-pagination-hover-color: #409eff;
}

.pagination :deep(.el-pagination__total) {
  color: #606266;
  font-weight: 500;
}

.pagination :deep(.el-pagination__sizes) {
  color: #606266;
}

.pagination :deep(.el-pagination__jump) {
  color: #606266;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 16px 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .header-left {
    gap: 12px;
  }

  .header-icon {
    font-size: 20px;
    padding: 10px;
    width: 40px;
    height: 40px;
  }

  .header-title {
    font-size: 18px;
  }

  .header-subtitle {
    font-size: 12px;
  }

  .section-content {
    padding: 16px;
  }

  .header-right {
    margin-top: 8px;
  }

  .data-count {
    font-size: 12px;
    padding: 4px 8px;
  }

  .pagination-container {
    margin-top: 16px;
    padding: 12px 0;
  }

  .pagination {
    --el-pagination-font-size: 12px;
  }
}
</style>