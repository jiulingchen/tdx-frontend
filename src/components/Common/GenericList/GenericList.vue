<template>
  <el-card class="generic-list-card" :class="cardClass" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon" :class="iconClass">
            <component :is="icon || defaultIcon" />
          </el-icon>
          <span class="header-title">{{ title }}</span>
        </div>
        <div class="header-controls">
          <MarketSelector
            v-if="showMarketSelector"
            v-model="localListMarket"
            @change="handleMarketChange"
          />
          <StockSearch
            v-model="searchKeyword"
            :placeholder="searchPlaceholder"
            :loading="loading"
            @search="onSearch"
          />
          <RefreshButton @click="onRefresh" />
          <el-tag type="info" v-if="total" class="count-tag">总数：{{ total }}</el-tag>
          <el-tag type="success" v-if="items.length" class="count-tag">展示：{{ items.length }}</el-tag>
        </div>
      </div>
    </template>

    <GenericTable
      :items="items"
      :loading="loading"
      :type="type"
      @view-details="viewDetails"
    />

    <Pagination
      :page="page"
      :page-size="pageSize"
      :total="total"
      @page-change="onPageChange"
      @size-change="onSizeChange"
    />
  </el-card>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { DataBoard, Coin, Tickets } from '@element-plus/icons-vue'
import MarketSelector from './MarketSelector.vue'
import StockSearch from './StockSearch.vue'
import RefreshButton from './RefreshButton.vue'
import GenericTable from './GenericTable.vue'
import Pagination from './Pagination.vue'
import { useGenericList } from './useGenericList'
import type { GenericItem } from './types'

const props = withDefaults(defineProps<{
  title?: string
  type?: 'stock' | 'cb' | 'etf'
  icon?: any
  listMarket?: 'SH' | 'SZ'
  loading?: boolean
  items?: GenericItem[]
  page?: number
  pageSize?: number
  total?: number
  searchPlaceholder?: string
  showMarketSelector?: boolean
  cardClass?: string
}>(), {
  title: '金融产品列表',
  type: 'stock',
  listMarket: 'SH',
  loading: false,
  items: () => [],
  page: 1,
  pageSize: 10,
  total: 0,
  searchPlaceholder: '搜索代码或名称',
  showMarketSelector: true,
  cardClass: ''
})

const emit = defineEmits<{
  (e: 'update:listMarket', value: 'SH' | 'SZ'): void
  (e: 'fetch-list'): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
  (e: 'search', keyword: string): void
  (e: 'refresh'): void
  (e: 'view-details', item: GenericItem): void
}>()

// 默认图标
const defaultIcon = computed(() => {
  switch (props.type) {
    case 'cb':
      return Coin
    case 'etf':
      return Tickets
    default:
      return DataBoard
  }
})

// 图标类名
const iconClass = computed(() => {
  return {
    'stock': props.type === 'stock',
    'cb': props.type === 'cb',
    'etf': props.type === 'etf'
  }
})

// 卡片类名
const cardClass = computed(() => {
  return [
    props.cardClass,
    `generic-list-card--${props.type}`
  ]
})

// 使用组合式函数
const {
  localListMarket,
  searchKeyword,
  onMarketChange,
  handleFetchList,
  onPageChange,
  onSizeChange,
  handleSearch,
  handleRefresh,
  viewDetails
} = useGenericList(props, emit)

// 处理市场变化
const handleMarketChange = (value: 'SH' | 'SZ') => {
  onMarketChange(value)
  handleFetchList() // 市场变化时获取新数据
}

// 处理搜索
const onSearch = () => {
  handleSearch()
  handleFetchList() // 搜索时获取新数据
}

// 处理刷新
const onRefresh = () => {
  handleRefresh()
  handleFetchList() // 刷新时获取新数据
}

// 组件挂载时获取初始数据
onMounted(() => {
  handleFetchList()
})
</script>

<style scoped>
.generic-list-card {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  position: relative;
  overflow: hidden;
}

.generic-list-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.generic-list-card--cb::before {
  background: linear-gradient(90deg, #67c23a, #67c23a);
}

.generic-list-card--etf::before {
  background: linear-gradient(90deg, #e6a23c, #e6a23c);
}

.card-header {
  margin-bottom: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8);
}

.header-icon {
  font-size: 22px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.header-icon.cb {
  color: #67c23a;
  background: rgba(103, 194, 58, 0.1);
}

.header-icon.etf {
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.count-tag {
  margin: 0;
  border-radius: 12px;
  padding: 4px 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-controls {
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .header-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .count-tag {
    font-size: 12px;
  }
}
</style>