<template>
  <div class="cb-component-card">
    <div class="cb-component-header">
      <div class="cb-header-left">
        <el-icon class="cb-header-icon"><Coin /></el-icon>
        <div class="cb-header-text">
          <span class="cb-header-title">可转债列表</span>
        </div>
      </div>
      <div class="cb-header-right">
        <el-select v-model="listMarket" placeholder="选择市场" size="small" style="width: 120px; margin-right: 10px;">
          <el-option label="沪市 (SH)" value="SH"></el-option>
          <el-option label="深市 (SZ)" value="SZ"></el-option>
        </el-select>
        <el-input
          v-model="searchKeyword"
          placeholder="搜索可转债"
          size="small"
          style="width: 200px; margin-right: 10px;"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" size="small" @click="handleSearch">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button type="success" size="small" @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    <div class="cb-component-content">
      <el-table
        :data="listItems"
        v-loading="loading"
        element-loading-text="加载中..."
        style="width: 100%"
        stripe
        @row-click="handleRowClick"
      >
        <el-table-column prop="symbol" label="转债代码" width="100" sortable />
        <el-table-column prop="name" label="转债名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="underlyingSymbol" label="正股代码" width="100" />
        <el-table-column prop="underlyingName" label="正股名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="lastPrice" label="最新价" width="100" sortable>
          <template #default="scope">
            {{ scope.row.lastPrice ? scope.row.lastPrice.toFixed(3) : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="changePercent" label="涨跌幅" width="100" sortable>
          <template #default="scope">
            <span :class="getPriceChangeClass(scope.row.changePercent)">
              {{ formatChangePercent(scope.row.changePercent) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="conversionPremium" label="转股溢价率" width="120" sortable>
          <template #default="scope">
            {{ scope.row.conversionPremium !== undefined ? scope.row.conversionPremium.toFixed(2) + '%' : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="bondYield" label="债券收益率" width="120" sortable>
          <template #default="scope">
            {{ scope.row.bondYield !== undefined ? scope.row.bondYield.toFixed(2) + '%' : '--' }}
          </template>
        </el-table-column>
        <el-table-column prop="volume" label="成交量" width="120" sortable>
          <template #default="scope">
            {{ formatVolume(scope.row.volume) }}
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click.stop="handleViewDetails(scope.row)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="totalItems"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { Coin, Search, Refresh } from '@element-plus/icons-vue'
import type { ConvertibleBondListItem } from '@/modules/cb/types/cbTypes'

const props = defineProps<{
  listMarket?: 'SH' | 'SZ'
  loading?: boolean
  items?: ConvertibleBondListItem[]
  page?: number
  pageSize?: number
  total?: number
}>()

const emit = defineEmits<{
  (e: 'fetch-list'): void
  (e: 'page-change', page: number): void
  (e: 'size-change', pageSize: number): void
  (e: 'update:listMarket', market: 'SH' | 'SZ'): void
  (e: 'search', keyword: string): void
  (e: 'refresh'): void
  (e: 'view-details', item: ConvertibleBondListItem): void
}>()

// 响应式数据
const listMarket = computed({
  get: () => props.listMarket || 'SH',
  set: (value) => emit('update:listMarket', value)
})

const currentPage = computed({
  get: () => props.page || 1,
  set: (value) => emit('page-change', value)
})

const pageSize = computed({
  get: () => props.pageSize || 20,
  set: (value) => emit('size-change', value)
})

const totalItems = computed(() => props.total || 0)
const listItems = computed(() => props.items || [])

const searchKeyword = ref('')

// 格式化成交量
const formatVolume = (volume: number): string => {
  if (volume === undefined) return '--'
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
}

// 获取价格变化类
const getPriceChangeClass = (changePercent: number) => {
  if (changePercent === undefined) return ''
  return changePercent > 0 ? 'up' : changePercent < 0 ? 'down' : ''
}

// 格式化涨跌幅
const formatChangePercent = (changePercent: number) => {
  if (changePercent === undefined) return '--'
  const sign = changePercent > 0 ? '+' : ''
  return `${sign}${changePercent.toFixed(2)}%`
}

// 事件处理函数
const handleSearch = () => {
  emit('search', searchKeyword.value)
}

const handleRefresh = () => {
  emit('refresh')
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  emit('fetch-list')
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  emit('fetch-list')
}

const handleRowClick = (row: ConvertibleBondListItem) => {
  handleViewDetails(row)
}

const handleViewDetails = (item: ConvertibleBondListItem) => {
  emit('view-details', item)
}

// 监听市场变化
watch(() => listMarket.value, () => {
  currentPage.value = 1
  emit('fetch-list')
})

// 组件挂载时获取数据
onMounted(() => {
  emit('fetch-list')
})
</script>

<style scoped>
@import '@/assets/styles/components/CbComponents.css';

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.up {
  color: #f56c6c;
}

.down {
  color: #409eff;
}
</style>