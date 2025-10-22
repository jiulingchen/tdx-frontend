<template>
  <el-card class="financial-list-card" :class="cardClass" shadow="hover">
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
            @change="onMarketChange"
          />
          <StockSearch
            v-model="searchKeyword"
            :placeholder="searchPlaceholder"
            :loading="loading"
            @search="handleSearch"
          />
          <RefreshButton @click="handleRefresh" />
          <el-tag type="info" v-if="total !== undefined && total !== null && total > 0" class="count-tag">总数：{{ total }}</el-tag>
          <el-tag type="success" v-if="items && items.length" class="count-tag">展示：{{ items.length }}</el-tag>
        </div>
      </div>
    </template>

    <FinancialTable
      :items="items || []"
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
import { computed } from 'vue'
import { DataBoard, Coin, Tickets } from '@element-plus/icons-vue'
import MarketSelector from './MarketSelector.vue'
import StockSearch from './StockSearch.vue'
import RefreshButton from './RefreshButton.vue'
import FinancialTable from './FinancialTable.vue'
import Pagination from './Pagination.vue'
import { useFinancialList } from './useFinancialList'
import type { FinancialItem } from './types'

const props = withDefaults(defineProps<{
  title?: string
  type?: 'stock' | 'cb' | 'etf'
  icon?: any
  listMarket?: 'SH' | 'SZ'
  loading?: boolean
  items?: FinancialItem[]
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
  (e: 'view-details', item: FinancialItem): void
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
    `financial-list-card--${props.type}`
  ]
})

// 使用组合式函数
const {
  localListMarket,
  searchKeyword,
  onMarketChange,
  onPageChange,
  onSizeChange,
  handleSearch,
  handleRefresh,
  viewDetails
} = useFinancialList(props, emit)
</script>

<style scoped>
@import '@/assets/styles/components/Common/FinancialList/FinancialList.css';
</style>