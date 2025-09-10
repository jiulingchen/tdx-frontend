<template>
  <div class="related-wrap">
    <el-divider content-position="left">关联企业</el-divider>
    <div v-if="companies.length === 0">
      <el-alert title="未解析到关联企业，显示原始片段用于调试" type="warning" show-icon />
      <pre class="raw">{{ relatedSectionPreview }}</pre>
    </div>
    <div v-else>
      <!-- 表格数据 -->
      <el-table :data="paginatedCompanies" border>
        <el-table-column prop="date" label="截止日期" />
        <el-table-column prop="name" label="关联方名称" />
        <el-table-column prop="relationship" label="关联关系">
          <template #default="scope">
            <el-tag :type="tagType(scope.row.relationship)" size="small">{{ scope.row.relationship }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ownership" label="所占比例(%)">
          <template #default="scope">
            {{ scope.row.ownership || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="investBegin" label="投资期初(元)" />
        <el-table-column prop="investEnd" label="投资期末(元)" />
        <el-table-column prop="business" label="主营业务" />
      </el-table>
      
      <!-- 分页控制（底部） -->
      <div class="pagination-controls">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="companies.length"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  companies: any[]
  relatedSectionPreview: string
  tagType: (relationship: string) => 'success' | 'warning' | 'danger' | 'info' | 'primary'
}>()

// 分页相关状态
const currentPage = ref(1)
const pageSize = ref(10)

// 计算当前页的数据
const paginatedCompanies = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.companies.slice(start, end)
})

// 分页事件处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  // 重置到第一页
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}
</script>

<style scoped>
.related-wrap {
  margin-top: 16px;
}

.raw {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

.pagination-controls {
  margin: 16px 0;
  display: flex;
  justify-content: center;
}
</style>