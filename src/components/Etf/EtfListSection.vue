<template>
  <GenericList
    title="ETF列表"
    search-placeholder="搜索ETF代码或名称"
    :list-market="listMarket"
    :loading="loading"
    :items="genericItems"
    :page="page"
    :page-size="pageSize"
    :total="total"
    :columns="etfListColumns"
    card-class="etf-list-card"
    @update:list-market="onUpdateListMarket"
    @fetch-list="$emit('fetch-list')"
    @page-change="$emit('page-change', $event)"
    @size-change="$emit('size-change', $event)"
    @search="onSearch"
    @refresh="$emit('refresh')"
    @view-details="onViewDetails"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { GenericList } from '@/components/Common/GenericList'
import { etfListColumns, convertEtfItemToGeneric } from './etfListAdapter'

// 这里应该定义ETF项目的类型
interface EtfItem {
  symbol: string
  name: string
  market: string
  lastPrice: number
  changePercent: number
  volume: number
  amount: number
}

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
}>()

// 转换items为通用列表项格式
const genericItems = computed(() => {
  return (props.items || []).map(convertEtfItemToGeneric)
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

const onSearch = (keyword: string) => {
  emit('search', keyword)
}

const onViewDetails = (item: any) => {
  // 将通用项转换回ETF项
  const originalItem = props.items?.find(etfItem => etfItem.symbol === item.symbol)
  if (originalItem) {
    emit('view-details', originalItem)
  }
}
</script>

<style scoped>
.etf-list-card {
  margin: 16px 0;
}

.etf-list-card :deep(.header-title) {
  color: #67c23a;
}
</style>