<template>
  <el-card class="same-issuer-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Connection /></el-icon>
          <div class="header-content">
            <h3 class="header-title">相同发行人</h3>
            <span class="header-subtitle">同一发行人发行的其他债券</span>
          </div>
        </div>
      </div>
    </template>
    <div class="card-content">
      <div v-if="showNoData" class="empty-state">
        <div class="empty-content">
          <el-icon class="empty-icon"><Connection /></el-icon>
          <h4 class="empty-title">暂无相同发行人信息</h4>
          <p class="empty-description">当前发行人没有发行其他债券</p>
        </div>
      </div>
      <div v-else class="table-container">
        <el-table 
          :data="tableData" 
          style="width: 100%" 
          size="small" 
          :border="true"
          stripe
        >
          <el-table-column prop="stockCode" label="股票代码" width="120" align="center">
            <template #default="scope">
              <el-tag type="primary" size="small">{{ scope.row.stockCode }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="stockName" label="股票简称" width="120" align="center" />
          <el-table-column prop="bondCode" label="转债代码" width="120" align="center">
            <template #default="scope">
              <el-tag type="success" size="small">{{ scope.row.bondCode }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="bondName" label="转债简称" align="center" />
        </el-table>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Connection } from '@element-plus/icons-vue'
import type { SameIssuer } from '@/modules/cb/cbInfoParser'

const props = defineProps<{
  sameIssuer: SameIssuer
}>()

// 计算是否有数据
const hasData = computed(() => Object.keys(props.sameIssuer).length > 0)

// 计算表格数据
const tableData = computed(() => {
  // 如果没有数据或状态为暂无数据，直接返回空数组
  if (!hasData.value || props.sameIssuer.status === '暂无数据') {
    return []
  }
  
  const data: Array<{stockCode: string, stockName: string, bondCode: string, bondName: string}> = []
  
  // 遍历相同发行人数据
  for (const [key, value] of Object.entries(props.sameIssuer)) {
    // 跳过状态字段
    if (key === 'status') continue
    
    // 解析值格式: "股票名称 (股票代码) - 转债名称 (转债代码)"
    const match = value.match(/(.+)\s*\((.+)\)\s*-\s*(.+)\s*\((.+)\)/)
    if (match) {
      data.push({
        stockCode: match[2] || '',
        stockName: match[1] || '',
        bondCode: match[4] || '',
        bondName: match[3] || ''
      })
    }
  }
  
  return data
})

// 计算是否显示暂无数据状态
const showNoData = computed(() => {
  return !hasData.value || props.sameIssuer.status === '暂无数据' || tableData.value.length === 0
})
</script>

<style scoped>
.same-issuer-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.same-issuer-card:hover {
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
  color: #67c23a;
  background: rgba(103, 194, 58, 0.1);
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

.card-content {
  padding: 20px;
}

.table-container {
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #ebeef5;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
}
</style>