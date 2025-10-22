<template>
  <FinancialList
    title="股票列表"
    type="stock"
    :list-market="listMarket"
    :loading="loading"
    :items="items"
    :page="page"
    :page-size="pageSize"
    :total="total"
    :search-placeholder="searchPlaceholder"
    :show-market-selector="showMarketSelector"
    :card-class="cardClass"
    @update:list-market="$emit('update:listMarket', $event)"
    @fetch-list="$emit('fetch-list')"
    @page-change="$emit('page-change', $event)"
    @size-change="$emit('size-change', $event)"
    @search="$emit('search', $event)"
    @refresh="$emit('refresh')"
    @view-details="$emit('view-details', $event)"
  />
</template>

<script setup lang="ts">
import { FinancialList } from '@/components/Common/FinancialList'
import '@/assets/styles/market/StockListSection.css'

withDefaults(defineProps<{
  listMarket?: 'SH' | 'SZ'
  loading?: boolean
  items?: any[]
  page?: number
  pageSize?: number
  total?: number
  searchPlaceholder?: string
  showMarketSelector?: boolean
  cardClass?: string
}>(), {
  listMarket: 'SH',
  loading: false,
  items: () => [],
  page: 1,
  pageSize: 10,
  total: 0,
  searchPlaceholder: '搜索股票代码或名称',
  showMarketSelector: true,
  cardClass: 'stock-list-card'
})

const emit = defineEmits<{
  (e: 'update:listMarket', value: 'SH' | 'SZ'): void
  (e: 'fetch-list'): void
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
  (e: 'search', keyword: string): void
  (e: 'refresh'): void
  (e: 'view-details', stock: any): void
}>()
</script>

<style scoped>
/* 移除重复的样式定义，使用FinancialList.css中的样式 */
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