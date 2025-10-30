<template>
  <div class="etf-filter-panel">
    <el-card class="filter-card" shadow="hover">
      <template #header>
        <div class="filter-header">
          <h4>ETF筛选</h4>
          <el-button size="small" type="text" @click="resetFilters">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </div>
      </template>

      <div class="filter-content">
        <!-- 市场筛选 -->
        <div class="filter-group">
          <label class="filter-label">市场</label>
          <el-radio-group v-model="filters.market" @change="handleFilterChange">
            <el-radio-button label="ALL">全部</el-radio-button>
            <el-radio-button label="SH">上交所</el-radio-button>
            <el-radio-button label="SZ">深交所</el-radio-button>
          </el-radio-group>
        </div>

        <!-- 分类筛选 -->
        <div class="filter-group">
          <label class="filter-label">分类</label>
          <el-checkbox-group v-model="filters.categories" @change="handleFilterChange">
            <el-checkbox label="宽基指数">宽基指数</el-checkbox>
            <el-checkbox label="行业主题">行业主题</el-checkbox>
            <el-checkbox label="策略指数">策略指数</el-checkbox>
            <el-checkbox label="商品期货">商品期货</el-checkbox>
          </el-checkbox-group>
        </div>

        <!-- 价格范围 -->
        <div class="filter-group">
          <label class="filter-label">价格范围</label>
          <div class="price-range">
            <el-input
              v-model="filters.minPrice"
              placeholder="最低价"
              size="small"
              type="number"
              @change="handleFilterChange"
            />
            <span class="range-separator">-</span>
            <el-input
              v-model="filters.maxPrice"
              placeholder="最高价"
              size="small"
              type="number"
              @change="handleFilterChange"
            />
          </div>
        </div>

        <!-- 涨跌幅范围 -->
        <div class="filter-group">
          <label class="filter-label">涨跌幅</label>
          <div class="change-range">
            <el-input
              v-model="filters.minChange"
              placeholder="最小涨跌幅"
              size="small"
              type="number"
              @change="handleFilterChange"
            />
            <span class="range-separator">-</span>
            <el-input
              v-model="filters.maxChange"
              placeholder="最大涨跌幅"
              size="small"
              type="number"
              @change="handleFilterChange"
            />
          </div>
        </div>

        <!-- 成交量筛选 -->
        <div class="filter-group">
          <label class="filter-label">成交量</label>
          <el-select v-model="filters.volumeLevel" @change="handleFilterChange">
            <el-option label="全部" value="" />
            <el-option label="高成交量" value="high" />
            <el-option label="中等成交量" value="medium" />
            <el-option label="低成交量" value="low" />
          </el-select>
        </div>

        <!-- 排序方式 -->
        <div class="filter-group">
          <label class="filter-label">排序</label>
          <el-select v-model="filters.sortBy" @change="handleFilterChange">
            <el-option label="默认" value="" />
            <el-option label="按代码" value="symbol" />
            <el-option label="按名称" value="name" />
            <el-option label="按价格" value="price" />
            <el-option label="按涨跌幅" value="change" />
            <el-option label="按成交量" value="volume" />
          </el-select>
        </div>

        <!-- 排序方向 -->
        <div class="filter-group">
          <label class="filter-label">排序方向</label>
          <el-radio-group v-model="filters.sortOrder" @change="handleFilterChange">
            <el-radio-button label="asc">升序</el-radio-button>
            <el-radio-button label="desc">降序</el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <div class="filter-actions">
        <el-button type="primary" @click="applyFilters">
          应用筛选
        </el-button>
        <el-button @click="resetFilters">
          重置
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { Refresh } from '@element-plus/icons-vue'

interface FilterOptions {
  market: string
  categories: string[]
  minPrice: string
  maxPrice: string
  minChange: string
  maxChange: string
  volumeLevel: string
  sortBy: string
  sortOrder: string
}

interface Emits {
  (e: 'filter-change', filters: FilterOptions): void
  (e: 'reset'): void
}

const emit = defineEmits<Emits>()

// 筛选条件
const filters = reactive<FilterOptions>({
  market: 'ALL',
  categories: [],
  minPrice: '',
  maxPrice: '',
  minChange: '',
  maxChange: '',
  volumeLevel: '',
  sortBy: '',
  sortOrder: 'asc'
})

// 方法
const handleFilterChange = () => {
  emit('filter-change', { ...filters })
}

const applyFilters = () => {
  emit('filter-change', { ...filters })
}

const resetFilters = () => {
  Object.assign(filters, {
    market: 'ALL',
    categories: [],
    minPrice: '',
    maxPrice: '',
    minChange: '',
    maxChange: '',
    volumeLevel: '',
    sortBy: '',
    sortOrder: 'asc'
  })
  emit('reset')
  emit('filter-change', { ...filters })
}
</script>

<style scoped>
.etf-filter-panel {
  width: 100%;
}

.filter-card {
  border-radius: 12px;
  overflow: hidden;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.filter-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.price-range,
.change-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.range-separator {
  color: #999;
  font-size: 14px;
}

.filter-actions {
  margin-top: 20px;
  display: flex;
  gap: 12px;
  justify-content: center;
}

:deep(.el-checkbox-group) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

:deep(.el-checkbox) {
  margin-right: 0;
}

@media (max-width: 768px) {
  .filter-content {
    gap: 16px;
  }
  
  .price-range,
  .change-range {
    flex-direction: column;
    align-items: stretch;
  }
  
  .range-separator {
    text-align: center;
  }
}
</style>
