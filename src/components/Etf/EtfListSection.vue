<template>
  <FinancialList
    title="ETF列表"
    type="etf"
    :list-market="listMarket"
    :loading="loading"
    :items="financialItems || []"
    :page="page"
    :page-size="pageSize"
    :total="total"
    search-placeholder="搜索ETF"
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
import { convertEtfItemToFinancial } from './etfListAdapter'
import type { EtfItem } from '@/modules/etf/useEtf'

const props = withDefaults(defineProps<{
  listMarket?: 'SH' | 'SZ'
  loading?: boolean
  items?: EtfItem[]
  page?: number
  pageSize?: number
  total?: number
}>(), {
  listMarket: 'SH',
  loading: false,
  items: () => [],
  page: 1,
  pageSize: 20,
  total: 0
})

const emit = defineEmits<{
  (e: 'fetch-list'): void
  (e: 'page-change', page: number): void
  (e: 'size-change', pageSize: number): void
  (e: 'update:listMarket', market: 'SH' | 'SZ'): void
  (e: 'search', keyword: string): void
  (e: 'refresh'): void
  (e: 'view-details', item: EtfItem): void
  (e: 'quick-query', item: EtfItem): void
}>()

// 转换items为通用金融产品列表项格式
const financialItems = computed(() => {
  return (props.items || []).map(convertEtfItemToFinancial)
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
  // 将通用项转换回ETF项
  const originalItem = props.items?.find(etfItem => etfItem.symbol === item.symbol)
  if (originalItem) {
    emit('view-details', originalItem)
    // 同时触发快速查询事件
    emit('quick-query', originalItem)
  }
}
</script>