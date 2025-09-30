<template>
  <div class="major-guarantee-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><Star /></el-icon>
        <div class="header-content">
          <h3 class="header-title">重大担保</h3>
          <span class="header-subtitle">Major Guarantee</span>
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
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="!data || data.length === 0" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无重大担保数据"
        />
      </div>
      
      <div v-else class="table-container">
        <el-table
          :data="data"
          style="width: 100%"
          border
          class="major-guarantee-table"
          stripe
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '12px 8px' }"
        >
          <el-table-column
            prop="date"
            label="日期"
            width="120"
            header-align="center"
            align="center"
            
          />
          <el-table-column
            prop="guarantor"
            label="担保方"
            width="120"
            header-align="center"
            align="center"
            
          />
          <el-table-column
            prop="guaranteeAmount"
            label="担保金额"
            width="120"
            header-align="center"
            align="right"
            
          />
          <el-table-column
            prop="guaranteeType"
            label="担保类型"
            width="120"
            header-align="center"
            align="center"
            
          />
          <el-table-column
            prop="guaranteePeriod"
            label="担保期限"
            width="100"
            header-align="center"
            align="center"
            
          />
          <el-table-column
            prop="guaranteePurpose"
            label="担保目的"
            width="120"
            header-align="center"
            align="center"
            
          />
          <el-table-column
            prop="content"
            label="详细内容"
            min-width="200"
            header-align="center"
            align="left"
            show-overflow-tooltip
          />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTable, ElTableColumn } from 'element-plus'
import { Star, ArrowDown } from '@element-plus/icons-vue'
import type { MajorGuaranteeItem } from '../../../modules/market/types/capitalOperationsTypes'

interface Props {
  data?: MajorGuaranteeItem[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  loading: false
})

// 折叠状态 - 初始时根据数据状态决定是否折叠
const isCollapsed = ref(!props.data || props.data.length === 0)

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化，当没有数据时默认折叠
watch(() => props.data, (newData) => {
  if (!newData || newData.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { deep: true })

</script>

<style scoped>
.major-guarantee-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
}

.major-guarantee-section:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  border-radius: 8px 8px 0 0;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #f0f9ff;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.header-icon:hover {
  background: #e1f5fe;
  transform: scale(1.1);
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.2s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.loading-container,
.empty-container {
  padding: 40px 20px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-content {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.table-container {
  flex: 1;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.major-guarantee-table {
  border-radius: 6px;
  overflow: hidden;
}

.major-guarantee-table :deep(.el-table__header) {
  background-color: #f5f7fa;
}

.major-guarantee-table :deep(.el-table__row:hover) {
  background-color: #f0f9ff;
}

.major-guarantee-table :deep(.el-table__row) {
  transition: background-color 0.3s ease;
}

.major-guarantee-table :deep(.el-table__cell) {
  padding: 12px 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .section-content {
    padding: 16px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .header-icon {
    width: 32px;
    height: 32px;
    font-size: 18px;
  }
}
</style>