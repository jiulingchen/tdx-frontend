<script setup lang="ts">
import { defineProps, defineEmits, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Edit, VideoPlay } from '@element-plus/icons-vue'
import type { StrategyInfo } from '@/modules/strategy/strategy'

const props = defineProps<{
  items: StrategyInfo[]
  loading?: boolean
  keyword?: string
}>()

const emit = defineEmits<{
  (e: 'edit', item: StrategyInfo): void
  (e: 'run', item: StrategyInfo): void
  (e: 'reload'): void
  (e: 'update:keyword', val: string): void
}>()

const localKeyword = computed({
  get: () => props.keyword || '',
  set: (v: string) => emit('update:keyword', v)
})

const handleEdit = (item: StrategyInfo) => {
  emit('edit', item)
}

const handleRun = (item: StrategyInfo) => {
  emit('run', item)
}

const handleReload = () => {
  emit('reload')
  ElMessage.success('正在刷新策略模型...')
}
</script>

<template>
  <div class="strategy-list-table">
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-input
        v-model="localKeyword"
        placeholder="搜索策略名称、作者、标签或描述"
        clearable
        class="search-input"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-button
        type="primary"
        :loading="loading"
        @click="handleReload"
      >
        <el-icon><Refresh /></el-icon>
        刷新模型
      </el-button>
    </div>

    <!-- 策略列表表格 -->
    <el-table
      :data="items"
      :loading="loading"
      stripe
      style="width: 100%"
      empty-text="暂无策略模型"
      class="strategy-table"
    >
      <el-table-column prop="name" label="策略名称" min-width="220" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="strategy-name">
            <span class="name-text">{{ row.title || row.name }}</span>
            <el-tag
              v-if="row.is_builtin"
              type="success"
              size="small"
              effect="plain"
              class="builtin-tag"
            >
              内置
            </el-tag>
          </div>
          <div v-if="row.name && row.name !== row.title" class="name-id">
            <span class="id-text">{{ row.name }}</span>
          </div>
          <div v-if="row.tags && row.tags.length" class="tags">
            <el-tag
              v-for="tag in row.tags"
              :key="tag"
              size="small"
              effect="plain"
              class="tag-item"
            >
              {{ tag }}
            </el-tag>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="description" label="描述" min-width="300" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="description-text">{{ row.description || '-' }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="version" label="版本" width="100" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.version" type="info" size="small" effect="plain">
            v{{ row.version }}
          </el-tag>
          <span v-else class="muted">-</span>
        </template>
      </el-table-column>

      <el-table-column prop="author" label="作者" width="120" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="author-text">{{ row.author || '-' }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <div class="action-buttons">
            <el-button
              type="primary"
              link
              size="small"
              @click="handleEdit(row)"
            >
              <el-icon><Edit /></el-icon>
              编辑参数
            </el-button>
            <el-button
              type="success"
              link
              size="small"
              @click="handleRun(row)"
            >
              <el-icon><VideoPlay /></el-icon>
              执行/回测
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.strategy-list-table {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  flex: 1;
  max-width: 400px;
}

.strategy-table {
  border-radius: 8px;
}

.strategy-name {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.name-text {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.name-id {
  margin-top: 4px;
}

.id-text {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  font-family: monospace;
}

.builtin-tag {
  font-size: 11px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.tag-item {
  font-size: 11px;
}

.description-text {
  color: var(--el-text-color-regular);
  font-size: 13px;
  line-height: 1.5;
}

.muted {
  color: var(--el-text-color-placeholder);
  font-size: 13px;
}

.author-text {
  color: var(--el-text-color-regular);
  font-size: 13px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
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

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
