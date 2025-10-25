<template>
  <FinancialList
    title="可转债列表"
    type="cb"
    :list-market="listMarket"
    :loading="loading"
    :items="genericItems || []"
    :page="page"
    :page-size="pageSize"
    :total="total"
    search-placeholder="搜索可转债"
    :show-market-selector="true"
    @update:list-market="onUpdateListMarket"
    @fetch-list="$emit('fetch-list')"
    @page-change="$emit('page-change', $event)"
    @size-change="$emit('size-change', $event)"
    @search="handleSearch"
    @refresh="$emit('refresh')"
    @view-details="onViewDetails"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { FinancialList } from '@/components/Common/FinancialList'
import { convertCbItemToGeneric } from './cbListAdapter'
import type { ConvertibleBondListItem } from '@/modules/cb/types/cbTypes'

const props = withDefaults(defineProps<{
  listMarket?: 'SH' | 'SZ'
  loading?: boolean
  items?: ConvertibleBondListItem[]
  page?: number
  pageSize?: number
  total?: number
}>(), {
  listMarket: 'SH',
  loading: false,
  items: () => [],
  page: 1,
  pageSize: 10,
  total: 0
})

const emit = defineEmits<{
  (e: 'fetch-list'): void
  (e: 'page-change', page: number): void
  (e: 'size-change', pageSize: number): void
  (e: 'update:listMarket', market: 'SH' | 'SZ'): void
  (e: 'search', keyword: string): void
  (e: 'refresh'): void
  (e: 'view-details', item: ConvertibleBondListItem): void
}>()

// 转换items为通用列表项格式
const genericItems = computed(() => {
  return (props.items || []).map(convertCbItemToGeneric)
})

// 计算属性
const listMarket = computed({
  get: () => props.listMarket,
  set: (value) => emit('update:listMarket', value)
})

const page = computed({
  get: () => props.page,
  set: (value) => emit('page-change', value)
})

const pageSize = computed({
  get: () => props.pageSize,
  set: (value) => emit('size-change', value)
})

// 事件处理函数
const onUpdateListMarket = (value: 'SH' | 'SZ') => {
  emit('update:listMarket', value)
}

const handleSearch = (keyword: string) => {
  emit('search', keyword)
}

const onViewDetails = (item: any) => {
  // 将通用项转换回可转债项
  const originalItem = props.items?.find(cbItem => cbItem.symbol === item.symbol)
  if (originalItem) {
    emit('view-details', originalItem)
  }
}
</script>