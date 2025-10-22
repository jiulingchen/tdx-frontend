<template>
  <GenericList
    :title="title"
    :search-placeholder="searchPlaceholder"
    :list-market="listMarket"
    :loading="loading"
    :items="items"
    :page="page"
    :page-size="pageSize"
    :total="total"
    :columns="columns"
    :card-class="cardClass"
    @update:list-market="onUpdateListMarket"
    @fetch-list="$emit('fetch-list')"
    @page-change="$emit('page-change', $event)"
    @size-change="$emit('size-change', $event)"
    @search="$emit('search', $event)"
    @refresh="$emit('refresh')"
    @view-details="onViewDetails"
  />
</template>

<script setup lang="ts">
import { GenericList } from '@/components/Common/GenericList'
import type { StockItem } from '@/modules/market/market'
import type { GenericItem } from '@/components/Common/GenericList/types'

// 使用匿名 props 声明避免 ts(6133) 警告
// 这些 props 仅用于透传给 GenericList 组件
withDefaults(defineProps<{
  /** 透传给 GenericList 组件的 props */
  title?: string
  /** 透传给 GenericList 组件的 props */
  searchPlaceholder?: string
  /** 透传给 GenericList 组件的 props */
  listMarket?: 'SH' | 'SZ'
  /** 透传给 GenericList 组件的 props */
  loading?: boolean
  /** 透传给 GenericList 组件的 props */
  items?: StockItem[]
  /** 透传给 GenericList 组件的 props */
  page?: number
  /** 透传给 GenericList 组件的 props */
  pageSize?: number
  /** 透传给 GenericList 组件的 props */
  total?: number
  /** 透传给 GenericList 组件的 props */
  columns?: string[]
  /** 透传给 GenericList 组件的 props */
  cardClass?: string
}>(), {
  title: '股票列表',
  searchPlaceholder: '搜索代码或名称',
  listMarket: 'SH',
  loading: false,
  items: () => [],
  page: 1,
  pageSize: 10,
  total: 0,
  columns: () => ['symbol', 'name'],
  cardClass: 'stock-list-card'
})

const emit = defineEmits<{
  (e: 'update:listMarket', value: 'SH' | 'SZ'): void
  (e: 'fetch-list'): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
  (e: 'search', keyword: string): void
  (e: 'refresh'): void
  (e: 'view-details', item: StockItem): void
}>()

const onUpdateListMarket = (value: 'SH' | 'SZ') => {
  emit('update:listMarket', value)
}

const onViewDetails = (item: GenericItem) => {
  // 将GenericItem转换为StockItem
  const stockItem: StockItem = {
    symbol: item.symbol,
    name: item.name,
    market: item.market as 'SH' | 'SZ'
  }
  emit('view-details', stockItem)
}
</script>