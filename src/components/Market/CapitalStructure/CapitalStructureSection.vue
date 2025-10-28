<template>
  <div class="capital-structure-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><DataAnalysis /></el-icon>
        <div class="header-content">
          <h3 class="header-title">股本结构</h3>
          <span class="header-subtitle">Capital Structure</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div class="section-content" v-show="!isCollapsed">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="5" animated />
      </div>
      
      <div v-else-if="!processedData || processedData.length === 0" class="empty-container">
        <el-empty 
          :image-size="80" 
          description="暂无股本结构数据"
        >
          <template #description>
            <div class="empty-description">
              <p class="empty-subtitle">暂无股本结构数据</p>
            </div>
          </template>
        </el-empty>
      </div>
      
      <div v-else class="table-container">
        <el-table
          :data="processedData"
          style="width: 100%"
          border
          class="capital-structure-table"
          :default-sort="{ prop: '项目', order: 'ascending' }"
          stripe
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '12px 8px' }"
        >
          <el-table-column
            prop="项目"
            label="项目"
            sortable
            min-width="180"
            show-overflow-tooltip
            :header-align="'center'"
            :align="'left'"
          />
          <el-table-column
            v-for="(date, index) in data?.dates"
            :key="index"
            :prop="date"
            :label="date"
            sortable
            min-width="140"
            show-overflow-tooltip
            :header-align="'center'"
            :align="'center'"
          />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElSkeleton, ElEmpty } from 'element-plus'
import { DataAnalysis, ArrowDown } from '@element-plus/icons-vue'

const props = defineProps<{
  data?: {
    header?: string
    dates: string[]
    data: Array<{[key: string]: string}>
  } | null
  loading?: boolean
}>()

// 折叠状态 - 初始时根据数据状态决定是否折叠
const isCollapsed = ref(!props.data || !props.data.data || props.data.data.length === 0)

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 处理数据，清除特殊字符
const processedData = computed(() => {
  if (!props.data || !props.data.data) {
    return []
  }

  const result = props.data.data.map(row => {
    const cleanedRow: any = {}
    for (const key in row) {
      if (typeof row[key] === 'string') {
        // 使用更宽松的字符过滤方法
        let cleanedValue = row[key];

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
        cleanedValue = cleanedValue.replace(/[^\u4e00-\u9fa5\w\d\s.,\-()%万亿]/g, '');

        // 再次清理可能残留的特殊字符
        cleanedValue = cleanedValue.replace(/\uE000/g, '');
        cleanedValue = cleanedValue.replace(/\s+/g, ' ').trim();

        cleanedRow[key] = cleanedValue || '-';
      } else {
        cleanedRow[key] = row[key];
      }
    }
    return cleanedRow;
  })

  return result;
})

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
.capital-structure-section {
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

.capital-structure-section::before {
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

.loading-container {
  padding: 40px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-container {
  padding: 60px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-description {
  text-align: center;
  margin-top: 16px;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: #606266;
  margin: 0 0 8px 0;
}

.empty-subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
  line-height: 1.5;
}

.table-container {
  overflow-x: auto;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background: #ffffff;
}

.capital-structure-table {
  width: 100%;
  min-width: 800px;
  border-radius: 12px;
  overflow: hidden;
}

/* 表格样式优化 */
.capital-structure-table :deep(.el-table__header-wrapper) {
  border-radius: 12px 12px 0 0;
}

.capital-structure-table :deep(.el-table__header) {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.capital-structure-table :deep(.el-table__header th) {
  background: transparent !important;
  border-bottom: 2px solid #dee2e6;
  font-weight: 600;
  font-size: 14px;
  color: #495057;
  padding: 16px 12px;
}

.capital-structure-table :deep(.el-table__body) {
  background: #ffffff;
}

.capital-structure-table :deep(.el-table__row) {
  transition: all 0.3s ease;
}

.capital-structure-table :deep(.el-table__row:hover) {
  background: linear-gradient(135deg, #f8f9ff 0%, #e3f2fd 100%) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.capital-structure-table :deep(.el-table__row td) {
  border-bottom: 1px solid #f1f3f4;
  padding: 14px 12px;
  font-size: 13px;
  color: #495057;
}

.capital-structure-table :deep(.el-table__row--striped td) {
  background: #fafbfc;
}

.capital-structure-table :deep(.el-table__row--striped:hover td) {
  background: transparent !important;
}

/* 项目列特殊样式 */
.capital-structure-table :deep(.el-table__body tr td:first-child) {
  font-weight: 500;
  color: #2c3e50;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
}

/* 数值列样式 */
.capital-structure-table :deep(.el-table__body tr td:not(:first-child)) {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  font-weight: 500;
  color: #1a73e8;
}

/* 表格边框优化 */
.capital-structure-table :deep(.el-table__border-left-patch) {
  border-left: none;
}

.capital-structure-table :deep(.el-table__border-bottom-patch) {
  border-bottom: none;
}

.capital-structure-table :deep(.el-table__border-right-patch) {
  border-right: none;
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

  .loading-container {
    padding: 30px 15px;
  }

  .empty-container {
    padding: 40px 15px;
  }

  .empty-title {
    font-size: 14px;
  }

  .empty-subtitle {
    font-size: 12px;
  }
}
</style>
