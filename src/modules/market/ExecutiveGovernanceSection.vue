<template>
  <div class="executive-governance-section">
    <div class="section-header">
      <h3 class="section-title">高层治理</h3>
      <div class="section-actions">
        <el-button 
          type="primary" 
          size="small" 
          :loading="loading" 
          @click="refresh"
        >
          刷新数据
        </el-button>
      </div>
    </div>

    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="5" animated />
    </div>

    <div v-else-if="error" class="error-container">
      <el-alert
        :title="error"
        type="error"
        show-icon
        :closable="false"
      />
    </div>

    <div v-else-if="data" class="content-container">
      <!-- 基本信息 -->
      <div class="basic-info">
        <el-descriptions title="基本信息" :column="3" border>
          <el-descriptions-item label="股票代码">{{ data.symbol }}</el-descriptions-item>
          <el-descriptions-item label="公司名称">{{ data.companyName }}</el-descriptions-item>
          <el-descriptions-item label="更新日期">{{ formatDate(data.updateDate) }}</el-descriptions-item>
          <el-descriptions-item label="董事会规模">{{ data.boardSize }}人</el-descriptions-item>
          <el-descriptions-item label="独立董事">{{ data.independentDirectorCount }}人</el-descriptions-item>
          <el-descriptions-item label="监事会规模">{{ data.supervisorySize }}人</el-descriptions-item>
          <el-descriptions-item label="高管平均年龄">{{ data.averageAge }}岁</el-descriptions-item>
          <el-descriptions-item label="高管平均薪酬">{{ data.averageSalary }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 高管信息 -->
      <div v-if="data.executives.length > 0" class="executives-section">
        <h4 class="subsection-title">高管信息</h4>
        <el-table :data="data.executives" border stripe>
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="position" label="职务" width="120" />
          <el-table-column prop="gender" label="性别" width="60" />
          <el-table-column prop="age" label="年龄" width="60" />
          <el-table-column prop="education" label="学历" width="100" />
          <el-table-column prop="termStart" label="任期开始" width="100" />
          <el-table-column prop="termEnd" label="任期结束" width="100" />
          <el-table-column prop="salary" label="薪酬" width="100" />
          <el-table-column prop="shares" label="持股数量" width="120" />
          <el-table-column prop="shareRatio" label="持股比例" width="100" />
          <el-table-column prop="resume" label="简历" min-width="200" show-overflow-tooltip />
        </el-table>
      </div>

      <!-- 董事会成员 -->
      <div v-if="data.boardMembers.length > 0" class="board-section">
        <h4 class="subsection-title">董事会成员</h4>
        <el-table :data="data.boardMembers" border stripe>
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="position" label="职务" width="120" />
          <el-table-column prop="gender" label="性别" width="60" />
          <el-table-column prop="age" label="年龄" width="60" />
          <el-table-column prop="education" label="学历" width="100" />
          <el-table-column prop="termStart" label="任期开始" width="100" />
          <el-table-column prop="termEnd" label="任期结束" width="100" />
          <el-table-column prop="salary" label="薪酬" width="100" />
          <el-table-column prop="shares" label="持股数量" width="120" />
          <el-table-column prop="shareRatio" label="持股比例" width="100" />
          <el-table-column prop="isIndependent" label="独立董事" width="80">
            <template #default="{ row }">
              <el-tag :type="row.isIndependent ? 'success' : 'info'" size="small">
                {{ row.isIndependent ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="resume" label="简历" min-width="200" show-overflow-tooltip />
        </el-table>
      </div>

      <!-- 监事会成员 -->
      <div v-if="data.supervisoryMembers.length > 0" class="supervisory-section">
        <h4 class="subsection-title">监事会成员</h4>
        <el-table :data="data.supervisoryMembers" border stripe>
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="position" label="职务" width="120" />
          <el-table-column prop="gender" label="性别" width="60" />
          <el-table-column prop="age" label="年龄" width="60" />
          <el-table-column prop="education" label="学历" width="100" />
          <el-table-column prop="termStart" label="任期开始" width="100" />
          <el-table-column prop="termEnd" label="任期结束" width="100" />
          <el-table-column prop="salary" label="薪酬" width="100" />
          <el-table-column prop="shares" label="持股数量" width="120" />
          <el-table-column prop="shareRatio" label="持股比例" width="100" />
          <el-table-column prop="resume" label="简历" min-width="200" show-overflow-tooltip />
        </el-table>
      </div>
    </div>

    <div v-else class="empty-container">
      <el-empty description="暂无高层治理数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useExecutiveGovernance } from './composables/useExecutiveGovernance'
import { formatDate } from './parsers/executiveGovernanceParser'
import type { ExecutiveGovernanceSectionProps } from './types/executiveGovernanceTypes'

// Props
const props = withDefaults(defineProps<ExecutiveGovernanceSectionProps>(), {
  limit: 1
})

// 使用composable
const { loading, error, data, refresh } = useExecutiveGovernance(props)

// 组件挂载时获取数据
onMounted(() => {
  refresh()
})
</script>

<style scoped>
.executive-governance-section {
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e7ed;
}

.section-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.section-actions {
  display: flex;
  gap: 10px;
}

.loading-container,
.error-container,
.empty-container {
  padding: 40px 0;
  text-align: center;
}

.content-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.basic-info {
  margin-bottom: 20px;
}

.subsection-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.executives-section,
.board-section,
.supervisory-section {
  margin-top: 20px;
}

:deep(.el-table) {
  font-size: 14px;
}

:deep(.el-table th) {
  background-color: #f5f7fa;
  font-weight: 600;
}

:deep(.el-descriptions__title) {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
}
</style>
