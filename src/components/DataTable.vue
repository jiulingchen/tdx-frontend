<template>
  <div class="data-table">
    <div class="toolbar">
      <slot name="filters">
        <el-input 
          v-model="keyword" 
          :placeholder="t('table.keyword')" 
          clearable 
          style="width: 220px;" 
        />
      </slot>
      <el-dropdown class="ml8">
        <el-button type="default">
          {{ t('table.columnDisplay') }}
          <i class="el-icon-arrow-down el-icon--right" />
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item v-for="col in internalColumns" :key="col.key" class="dropdown-item">
              <el-checkbox v-model="col.visible">{{ col.title }}</el-checkbox>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-button class="ml8" @click="exportCsv">{{ t('table.exportCsv') }}</el-button>
    </div>
    <el-table :data="pagedData" border style="width: 100%">
      <el-table-column 
        v-for="col in visibleColumns" 
        :key="col.key" 
        :prop="col.key" 
        :label="col.title" 
        :width="col.width" 
      />
    </el-table>
    <div class="pager">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next, jumper"
        :total="filteredData.length"
        :page-sizes="[10, 20, 50, 100]"
        v-model:page-size="pageSize"
        v-model:current-page="currentPage"
        :page-size-options="[
          { label: '10', value: 10 },
          { label: '20', value: 20 },
          { label: '50', value: 50 },
          { label: '100', value: 100 }
        ]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'
import { useDataTable, type TableColumn } from './DataTable.ts'
import '@/assets/styles/components/DataTable.css'

const props = defineProps<{
  rows: Record<string, any>[]
  columns: TableColumn[]
  rowKey?: string
}>()

const {
  t,
  keyword,
  pageSize,
  currentPage,
  internalColumns,
  visibleColumns,
  filteredData,
  pagedData,
  exportCsv
} = useDataTable(props)
</script>