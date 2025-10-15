<template>
  <div class="executive-table">
    <el-table 
      :data="data" 
      border 
      stripe 
      size="small"
      class="table"
      :height="tableHeight"
      :default-sort="{ prop: 'name', order: 'ascending' }"
      @row-click="handleRowClick"
      table-layout="auto"
    >
      <el-table-column prop="name" label="姓名" width="90" fixed="left">
        <template #default="{ row }">
          <div class="name-cell">
            <el-icon class="name-icon"><User /></el-icon>
            <span class="name-text">{{ row.name }}</span>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="position" label="公司职务" min-width="160" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="position-cell">
            <span class="position-text">{{ row.position }}</span>
            <el-tag 
              v-if="type === 'board' && (row as BoardMember).isIndependent" 
              type="success" 
              size="small"
              class="independent-tag"
            >
              独立
            </el-tag>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="gender" label="性别" width="60" />
      
      <el-table-column prop="education" label="学历" width="80" show-overflow-tooltip />
      
      <el-table-column prop="salary" label="薪酬(元)" width="110" sortable>
        <template #default="{ row }">
          <div class="salary-cell">
            <span class="salary-value">{{ formatSalary(row.salary) }}</span>
            <div v-if="row.salary && row.salary !== '-'" class="salary-indicator"></div>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="shares" label="持股数(股)" width="120" sortable>
        <template #default="{ row }">
          <div class="shares-cell">
            <span class="shares-value">{{ formatShares(row.shares) }}</span>
            <el-tag 
              v-if="row.shares && row.shares !== '0' && row.shares !== '-'" 
              type="success" 
              size="small"
              class="shares-tag"
            >
              有持股
            </el-tag>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { User } from '@element-plus/icons-vue'
import type { ExecutiveInfo, BoardMember, SupervisoryMember } from '@/modules/market/types/executiveGovernanceTypes'

// Props
interface Props {
  data: (ExecutiveInfo | BoardMember | SupervisoryMember)[]
  type: 'executive' | 'board' | 'supervisory'
  tableHeight?: number | string
}

withDefaults(defineProps<Props>(), {
  tableHeight: 420
})

// Emits
const emit = defineEmits<{
  rowClick: [executive: ExecutiveInfo | BoardMember | SupervisoryMember]
}>()

// 事件处理
const handleRowClick = (executive: ExecutiveInfo | BoardMember | SupervisoryMember) => {
  emit('rowClick', executive)
}

// 工具函数
const formatSalary = (salary: string): string => {
  if (!salary || salary.trim() === '') return '-'
  
  if (salary.includes('万') || salary.includes('亿') || salary.includes('元')) {
    return salary
  }
  
  const num = parseFloat(salary.replace(/,/g, ''))
  if (isNaN(num)) return salary
  
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(2)}亿`
  } else if (num >= 10000) {
    return `${(num / 10000).toFixed(2)}万`
  } else {
    return `${num.toFixed(2)}元`
  }
}

const formatShares = (shares: string): string => {
  if (!shares || shares.trim() === '') return '-'
  
  const num = parseFloat(shares.replace(/,/g, ''))
  if (isNaN(num)) return shares
  
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(2)}亿股`
  } else if (num >= 10000) {
    return `${(num / 10000).toFixed(2)}万股`
  } else {
    return `${num.toFixed(0)}股`
  }
}

</script>

<style scoped>
.executive-table {
  width: 100%;
  height: 100%;
}

.table {
  width: 100%;
  height: 100%;
  font-size: 14px;
}

.name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.name-icon {
  color: #409eff;
  font-size: 16px;
}

.name-text {
  font-weight: 500;
  color: #303133;
}

.position-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.position-text {
  font-weight: 500;
  color: #303133;
}

.independent-tag {
  align-self: flex-start;
}

.age-value {
  font-weight: 500;
  color: #303133;
}

.term-end {
  color: #606266;
}

.salary-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.salary-value {
  font-weight: 500;
  color: #e6a23c;
}

.salary-indicator {
  width: 20px;
  height: 2px;
  background: #e6a23c;
  border-radius: 1px;
}

.shares-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.shares-value {
  font-weight: 500;
  color: #303133;
}

.shares-tag {
  align-self: flex-start;
}

.ratio-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ratio-value {
  font-weight: 500;
  color: #303133;
}

.ratio-bar {
  width: 100%;
  height: 4px;
  background: #f0f0f0;
  border-radius: 2px;
  overflow: hidden;
}

.ratio-fill {
  height: 100%;
  background: linear-gradient(90deg, #67c23a, #409eff);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.resume-cell {
  max-width: 200px;
}

.resume-text {
  color: #606266;
  line-height: 1.4;
}

.no-resume {
  color: #c0c4cc;
  font-style: italic;
}

:deep(.el-table th) {
  background-color: #f8f9fa;
  font-weight: 600;
}

:deep(.el-table .el-table__row) {
  cursor: pointer;
}

:deep(.el-table .el-table__row:hover) {
  background-color: #f5f7fa;
}

:deep(.el-table .el-table__row:hover .name-text) {
  color: #409eff;
}

:deep(.el-table .el-table__row:hover .position-text) {
  color: #409eff;
}
</style>
