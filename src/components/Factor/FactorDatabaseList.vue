<script setup lang="ts">
import { computed } from 'vue'
import { Search, Refresh, View, Edit } from '@element-plus/icons-vue'
import type { Factor } from '@/modules/factor/types/factorModelTypes'

interface Props {
  factors: Factor[]
  loading: boolean
  keyword: string
  category: string
  status: string
  page: number
  pageSize: number
  total: number
  classifications: Array<{ id?: string; name?: string; category?: string }>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:keyword', val: string): void
  (e: 'update:category', val: string): void
  (e: 'update:status', val: string): void
  (e: 'search'): void
  (e: 'refresh'): void
  (e: 'view', factor: Factor): void
  (e: 'edit', factor: Factor): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
}>()

const localKeyword = computed({
  get: () => props.keyword,
  set: (v: string) => emit('update:keyword', v)
})

const localCategory = computed({
  get: () => props.category,
  set: (v: string) => emit('update:category', v)
})

const localStatus = computed({
  get: () => props.status,
  set: (v: string) => emit('update:status', v)
})

function handleSearch() {
  emit('search')
}

function handleRefresh() {
  emit('refresh')
}

function handleView(factor: Factor) {
  emit('view', factor)
}

function handleEdit(factor: Factor) {
  emit('edit', factor)
}

function handlePageChange(page: number) {
  emit('page-change', page)
}

function handleSizeChange(size: number) {
  emit('size-change', size)
}
</script>

<template>
  <div class="factor-database-list">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-input
        v-model="localKeyword"
        placeholder="搜索因子名称、描述、分类或作者"
        clearable
        class="search-input"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-select
        v-model="localCategory"
        placeholder="选择分类"
        clearable
        class="category-select"
        @change="handleSearch"
      >
        <el-option
          v-for="classification in classifications"
          :key="classification.id || classification.name || classification.category || String(Math.random())"
          :label="classification.name || classification.category || classification.id || '未知分类'"
          :value="classification.name || classification.category || classification.id"
        />
      </el-select>

      <el-select
        v-model="localStatus"
        placeholder="选择状态"
        clearable
        class="status-select"
        @change="handleSearch"
      >
        <el-option label="激活" value="active" />
        <el-option label="停用" value="inactive" />
        <el-option label="草稿" value="draft" />
      </el-select>

      <el-button
        type="primary"
        :loading="loading"
        :icon="Refresh"
        @click="handleRefresh"
      >
        刷新
      </el-button>
    </div>

    <!-- 因子列表表格 -->
    <el-table
      :data="factors"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无因子数据"
      class="factor-table"
    >
      <el-table-column prop="name" label="因子名称" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="factor-name">
            <span class="name-text">{{ row.name }}</span>
            <el-tag
              v-if="row.version"
              type="info"
              size="small"
              effect="plain"
              class="version-tag"
            >
              v{{ row.version }}
            </el-tag>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="description" label="描述" min-width="300" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="description-text">{{ row.description || '-' }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="category" label="分类" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <el-tag size="small" effect="plain">{{ row.category || '-' }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="author" label="作者" width="120" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="author-text">{{ row.author || '-' }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag
            :type="row.status === 'active' ? 'success' : row.status === 'draft' ? 'warning' : 'info'"
            size="small"
            effect="dark"
          >
            {{ row.status === 'active' ? '激活' : row.status === 'draft' ? '草稿' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="created_at" label="创建时间" width="180">
        <template #default="{ row }">
          <span class="time-text">{{ row.created_at ? new Date(row.created_at).toLocaleString('zh-CN') : '-' }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <div class="action-buttons">
            <el-button
              type="primary"
              link
              size="small"
              :icon="View"
              @click="handleView(row)"
            >
              查看
            </el-button>
            <el-button
              type="success"
              link
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div v-if="total > 0" class="pagination">
      <el-pagination
        :current-page="page"
        :page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<style scoped>
.factor-database-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 300px;
  max-width: 400px;
}

.category-select,
.status-select {
  width: 150px;
}

.factor-table {
  border-radius: 8px;
}

.factor-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.name-text {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.version-tag {
  font-size: 11px;
}

.description-text {
  color: var(--el-text-color-regular);
  font-size: 13px;
  line-height: 1.5;
}

.author-text {
  color: var(--el-text-color-regular);
  font-size: 13px;
}

.time-text {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-input {
    max-width: 100%;
  }

  .category-select,
  .status-select {
    width: 100%;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .pagination {
    justify-content: center;
  }
}
</style>

