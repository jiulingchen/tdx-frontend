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
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

export interface TableColumn {
  key: string
  title: string
  width?: number
  visible?: boolean
}

const props = defineProps<{
  rows: Record<string, any>[]
  columns: TableColumn[]
  rowKey?: string
}>()

const { t } = useI18n()

const keyword = ref('')
const pageSize = ref(20)
const currentPage = ref(1)

const internalColumns = reactive(props.columns.map(c => ({ ...c, visible: c.visible ?? true })))
const visibleColumns = computed(() => internalColumns.filter(c => c.visible))

const filteredData = computed(() => {
  if (!keyword.value) return props.rows
  const kw = keyword.value.toLowerCase()
  return props.rows.filter(row => Object.values(row).some(v => String(v).toLowerCase().includes(kw)))
})

const pagedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredData.value.slice(start, start + pageSize.value)
})

watch([pageSize, filteredData], () => { currentPage.value = 1 })

function exportCsv() {
  const cols = visibleColumns.value
  const header = cols.map(c => escapeCsv(c.title)).join(',')
  const lines = filteredData.value.map(row => cols.map(c => escapeCsv(row[c.key])).join(','))
  const csv = [header, ...lines].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'export.csv'
  a.click()
  URL.revokeObjectURL(url)
}

function escapeCsv(val: any) {
  const s = val == null ? '' : String(val)
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"'
  return s
}
</script>

<style scoped>
.data-table { width: 100%; }
.toolbar { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.ml8 { margin-left: 8px; }
.pager { display: flex; justify-content: flex-end; margin-top: 8px; }
.dropdown-item { padding: 4px 8px; }
</style>
