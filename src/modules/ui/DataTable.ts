import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

export interface TableColumn {
  key: string
  title: string
  width?: number
  visible?: boolean
}

export function useDataTable(props: { rows: Record<string, any>[]; columns: TableColumn[]; rowKey?: string }) {
  const { t } = useI18n()

  const keyword = ref('')
  const pageSize = ref(10)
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

  return {
    t,
    keyword,
    pageSize,
    currentPage,
    internalColumns,
    visibleColumns,
    filteredData,
    pagedData,
    exportCsv
  }
} 