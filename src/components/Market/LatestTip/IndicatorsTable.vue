<template>
  <div class="table-container" v-if="table">
    <h4 class="table-title" v-if="table.title">{{ table.title }}</h4>
    <div class="table-wrapper">
      <table class="parsed-table">
        <thead>
          <tr>
            <th v-for="(header, i) in table.headers" :key="i" :class="{ 'th-num': i > 0 }">{{ header }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, r) in table.rows" :key="r">
            <td v-for="(cell, c) in row" :key="c" :class="[ c === 0 ? 'kcol' : '', isNumeric(cell) ? classify(cell) : '' ]">
              {{ row[c] || cell }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ table?: { title?: string; headers: string[]; rows: any[] } }>()

const isNumeric = (val: unknown) => {
  if (val == null) return false
  const s = String(val).trim()
  // 识别数字、千分位、百分号、带“亿/万/元”结尾
  return /^[-+]?\d[\d,]*(\.\d+)?(%|亿|万|元)?$/.test(s)
}

const classify = (val: unknown) => {
  const s = String(val).trim()
  if (/^\-/.test(s)) return 'num num-down'
  if (/^\+/.test(s)) return 'num num-up'
  return 'num'
}
</script>

<style scoped>
.table-container { margin-top: 6px; }
.table-title { margin: 6px 0 8px; font-weight: 600; font-size: 14px; color: var(--el-text-color-primary); }
.table-wrapper { position: relative; width: 100%; overflow-x: auto; border: 1px solid var(--el-border-color-lighter); border-radius: 8px; }
/* 横向滚动左右渐隐提示 */
.table-wrapper::before,
.table-wrapper::after { content: ""; position: sticky; top: 0; width: 12px; height: 100%; pointer-events: none; z-index: 2; }
.table-wrapper::before { left: 0; background: linear-gradient(to right, rgba(0,0,0,0.06), rgba(0,0,0,0)); border-top-left-radius: 8px; border-bottom-left-radius: 8px; }
.table-wrapper::after { right: 0; background: linear-gradient(to left, rgba(0,0,0,0.06), rgba(0,0,0,0)); border-top-right-radius: 8px; border-bottom-right-radius: 8px; }

.parsed-table { width: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 0; background: var(--el-fill-color-blank); }
.parsed-table thead th { position: sticky; top: 0; z-index: 3; background: var(--el-fill-color-lighter); color: var(--el-text-color-regular); font-weight: 600; white-space: nowrap; }
/* 第一列粘性与样式 */
.parsed-table thead th:first-child,
.parsed-table tbody td:first-child { position: sticky; left: 0; z-index: 4; background: var(--el-bg-color); box-shadow: 1px 0 0 0 var(--el-border-color-lighter); }

/* 尺寸与密度 */
.parsed-table th, .parsed-table td { border-bottom: 1px solid var(--el-border-color-lighter); border-right: 1px solid var(--el-border-color-lighter); padding: 6px 10px; font-size: 12.5px; }
.parsed-table th:first-child, .parsed-table td:first-child { width: 28%; min-width: 140px; }
.parsed-table thead th:not(:first-child), .parsed-table tbody td:not(:first-child) { width: calc(72% / 6); }

/* 行交替背景与悬停 */
.parsed-table tbody tr:nth-child(odd) { background: var(--el-fill-color); }
.parsed-table tbody tr:hover { background: var(--el-fill-color-lighter); }

/* 关键列与数字对齐 */
.kcol { font-weight: 600; color: var(--el-text-color-primary); }
.num, .th-num { text-align: right; font-variant-numeric: tabular-nums; }
.num-up { color: #1a7f37; font-weight: 700; }
.num-down { color: #a61d24; font-weight: 700; }
</style> 