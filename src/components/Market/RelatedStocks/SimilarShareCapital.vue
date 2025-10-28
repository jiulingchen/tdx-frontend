<template>
  <div class="related-section">
    <div class="section-content">
      <el-empty v-if="grouped.length === 0" description="暂无股本相近个股" />

      <div v-else class="groups">
        <div v-for="(group, groupIndex) in grouped" :key="group.title" class="group-card">
          <div class="group-header">
            <div class="group-title">{{ group.title || '股本相近' }}</div>
            <el-tag type="info" size="small">{{ group.items.length }} 家</el-tag>
          </div>
          <el-table 
            :data="getPaginatedItems(group.items, groupIndex)" 
            size="small" 
            stripe 
            class="table"
            :lazy="true"
            :row-key="(row: RelatedStockItem) => `${row.code}-${row.rank}`"
            :default-sort="{ prop: 'rank', order: 'ascending' }"
          >
            <el-table-column prop="rank" label="排名" width="80" align="center" />
            <el-table-column prop="code" label="证券代码" width="110" align="center" />
            <el-table-column prop="name" label="股票名称" min-width="140" />
            <el-table-column prop="eps" label="每股收益(元)" width="120" align="right" />
            <el-table-column prop="bvps" label="每股净资产(元)" width="130" align="right" />
            <el-table-column prop="revenue" label="营业收入(元)" width="140" align="right" />
            <el-table-column prop="operatingProfit" label="营业利润(元)" width="140" align="right" />
            <el-table-column prop="netProfit" label="净利润(元)" width="120" align="right" />
          </el-table>
          <div v-if="group.items.length > pageSize" class="pagination-container">
            <el-pagination
              v-model:current-page="currentPages[groupIndex]"
              :page-size="pageSize"
              :total="group.items.length"
              layout="prev, pager, next, total"
              small
              @current-change="(page: number) => handlePageChange(page, groupIndex)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { RelatedStockItem } from '@/modules/market/types/relatedStocksTypes'

const props = defineProps<{ items: RelatedStockItem[] }>()

const pageSize = ref(10)
const currentPages = ref<number[]>([])

type GroupedItem = {
  title: string
  items: RelatedStockItem[]
}

const grouped = computed<GroupedItem[]>(() => {
  const groupsMap: Record<string, RelatedStockItem[]> = {}
  for (const it of props.items || []) {
    const key = (it.reason || '股本相近').trim()
    if (!groupsMap[key]) groupsMap[key] = []
    // 保留所有字段，包括财务数据
    groupsMap[key].push({
      rank: it.rank,
      code: it.code,
      name: it.name,
      eps: it.eps,
      bvps: it.bvps,
      revenue: it.revenue,
      operatingProfit: it.operatingProfit,
      netProfit: it.netProfit,
      reason: key
    })
  }
  return Object.keys(groupsMap).map(title => ({ 
    title, 
    items: groupsMap[title] || [] 
  }))
})

// 监听分组变化，重置分页状态
watch(grouped, (newGrouped) => {
  currentPages.value = new Array(newGrouped.length).fill(1)
}, { immediate: true })

const getPaginatedItems = (items: RelatedStockItem[], groupIndex: number) => {
  const currentPage = currentPages.value[groupIndex] || 1
  const start = (currentPage - 1) * pageSize.value
  const end = start + pageSize.value
  return items.slice(start, end)
}

const handlePageChange = (page: number, groupIndex: number) => {
  currentPages.value[groupIndex] = page
}
</script>

<style scoped>
.related-section { background: transparent; width: 100%; }
.section-content { padding: 20px; }
.table { width: 100%; }
.groups { display: flex; flex-direction: column; gap: 16px; }
.group-card { border: 1px solid #eaeaea; border-radius: 6px; overflow: hidden; background: #fff; }
.group-header { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: #f9fafb; border-bottom: 1px solid #eee; }
.group-title { font-weight: 600; color: #333; }
.pagination-container { padding: 12px; display: flex; justify-content: center; border-top: 1px solid #eee; background: #fafafa; }
</style>


