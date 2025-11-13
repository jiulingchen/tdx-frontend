<template>
  <div class="factor-library-section">
    <!-- 搜索和筛选栏 -->
    <div class="search-bar">
      <el-input
        v-model="localKeyword"
        placeholder="搜索因子名称或描述"
        clearable
        style="width: 300px; margin-right: 16px;"
        @input="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      
      <el-select
        v-model="localCategory"
        placeholder="选择分类"
        clearable
        style="width: 200px; margin-right: 16px;"
        @change="handleCategoryChange"
      >
        <el-option
          v-for="classification in validClassifications"
          :key="classification.id || classification.name || String(Math.random())"
          :label="classification.name || classification.category || classification.id || '未知分类'"
          :value="getClassificationValue(classification)"
        />
      </el-select>
      
      <el-button type="primary" @click="handleCreateFactor">
        <el-icon><Plus /></el-icon>
        创建因子
      </el-button>
    </div>

    <!-- 因子列表 -->
    <div class="factor-list">
      <el-table
        :data="factors"
        :loading="loading"
        stripe
        style="width: 100%"
        empty-text="暂无数据"
        @row-click="handleRowClick"
      >
        <el-table-column prop="name" label="因子名称" width="200" />
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="150" />
        <el-table-column prop="version" label="版本" width="100" />
        <el-table-column prop="author" label="作者" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              :type="row.status === 'active' ? 'success' : row.status === 'draft' ? 'warning' : 'info'"
              size="small"
            >
              {{ row.status === 'active' ? '激活' : row.status === 'draft' ? '草稿' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="handleViewFactor(row.name)">
              查看
            </el-button>
            <el-button link type="primary" size="small" @click.stop="handleEditFactor(row.name)">
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div v-if="total > 0" class="pagination">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import { Search, Plus } from '@element-plus/icons-vue'
import type { Factor, FactorClassification } from '@/modules/factor'

interface Props {
  loading: boolean
  classifications: FactorClassification[]
  factors: Factor[]
  page: number
  pageSize: number
  total: number
  keyword: string
  category: string
}

const props = defineProps<Props>()


const emit = defineEmits<{
  (e: 'load-factors', params?: any): void
  (e: 'load-classifications'): void
  (e: 'search', keyword: string): void
  (e: 'category-change', category: string): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
  (e: 'view-factor', factorName: string): void
  (e: 'create-factor'): void
  (e: 'edit-factor', factorName: string): void
}>()

const localKeyword = ref(props.keyword)
const localCategory = ref(props.category)
const page = ref(props.page)
const pageSize = ref(props.pageSize)

// 过滤有效的分类项（确保有有效的 value）
const validClassifications = computed(() => {
  return props.classifications.filter(classification => {
    const value = getClassificationValue(classification)
    return value !== undefined && value !== null && value !== ''
  })
})

// 获取分类的 value 值，确保始终返回有效值
const getClassificationValue = (classification: FactorClassification): string => {
  // 优先使用 category，然后是 name，最后是 id
  return classification.category || classification.name || classification.id || ''
}

// 防抖定时器
let debounceTimer: number | null = null
const DEBOUNCE_DELAY = 500 // 500ms防抖延迟

// 监听props变化
watch(() => props.keyword, (val) => {
  localKeyword.value = val
})

watch(() => props.category, (val) => {
  localCategory.value = val
})

watch(() => props.page, (val) => {
  page.value = val
})

watch(() => props.pageSize, (val) => {
  pageSize.value = val
})

// 防抖搜索
const handleSearch = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  debounceTimer = setTimeout(() => {
    emit('search', localKeyword.value)
  }, DEBOUNCE_DELAY) as unknown as number
}

onUnmounted(() => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
})

const handleCategoryChange = () => {
  emit('category-change', localCategory.value || '')
}

const handlePageChange = (val: number) => {
  emit('page-change', val)
}

const handleSizeChange = (val: number) => {
  emit('size-change', val)
}

const handleRowClick = (row: Factor) => {
  emit('view-factor', row.name)
}

const handleViewFactor = (factorName: string) => {
  emit('view-factor', factorName)
}

const handleCreateFactor = () => {
  emit('create-factor')
}

const handleEditFactor = (factorName: string) => {
  emit('edit-factor', factorName)
}
</script>

<style scoped>
.factor-library-section {
  padding: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.factor-list {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>

