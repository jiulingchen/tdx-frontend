<template>
  <div class="complex-table-container" v-if="data">
    <!-- 主要指标表格 -->
    <div v-if="data.indicatorsTable" class="indicators-section">
      <h4 class="section-title">主要指标</h4>
      <div class="table-wrapper">
        <table class="complex-table">
          <thead>
            <tr>
              <th v-for="(header, i) in data.indicatorsTable.headers" :key="i" :class="{ 'th-num': i > 0 }">{{ header }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, r) in data.indicatorsTable.rows" :key="r">
              <td v-for="(cell, c) in row" :key="c" :class="[ c === 0 ? 'kcol' : '', isNumeric(cell) ? classifyNumeric(cell) : '' ]">
                {{ row[c] || cell }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 关键指标摘要 -->
    <div v-if="data.metricsSummary && data.metricsSummary.length" class="metrics-section">
      <h4 class="section-title">关键指标摘要</h4>
      <div class="metrics-grid">
        <div v-for="(line, i) in data.metricsSummary" :key="i" class="metric-line">
          <span v-for="(part, idx) in splitMetricParts(line)" :key="idx" :class="part.type">{{ part.text }}</span>
        </div>
      </div>
    </div>

    <!-- 最新事项 -->
    <div v-if="data.latestEvents" class="events-section">
      <h4 class="section-title">最新事项</h4>
      <div class="events-table">
        <table class="complex-table">
          <tbody>
            <tr v-if="data.latestEvents.announcements && data.latestEvents.announcements.length">
              <td class="event-type">📢 最新公告</td>
              <td class="event-content">
                <div v-for="(item, i) in data.latestEvents.announcements" :key="i" class="event-item">{{ item }}</div>
              </td>
            </tr>
            <tr v-if="data.latestEvents.reports && data.latestEvents.reports.length">
              <td class="event-type">📰 最新报道</td>
              <td class="event-content">
                <div v-for="(item, i) in data.latestEvents.reports" :key="i" class="event-item">{{ item }}</div>
              </td>
            </tr>
            <tr v-if="data.latestEvents.dividends && data.latestEvents.dividends.length">
              <td class="event-type">💰 分红扩股</td>
              <td class="event-content">
                <div v-for="(item, i) in data.latestEvents.dividends" :key="i" class="event-item">{{ item }}</div>
              </td>
            </tr>
            <tr v-if="data.latestEvents.specials && data.latestEvents.specials.length">
              <td class="event-type">⚠️ 特别提醒</td>
              <td class="event-content">
                <div v-for="(item, i) in data.latestEvents.specials" :key="i" class="event-item">{{ item }}</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 附加表格（近五年每股收益对比、最新评级等） -->
    <div v-if="data.additionalTables && data.additionalTables.length" class="additional-tables-section">
      <div v-for="(table, index) in data.additionalTables" :key="index" class="additional-table">
        <h4 class="section-title">{{ table.title }}</h4>
        <div class="table-wrapper">
          <table class="complex-table" :class="table.type">
            <thead>
              <tr>
                <th v-for="(header, i) in table.headers" :key="i" :class="{ 'th-num': i > 0 && table.type !== 'ratings' }">{{ header }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, r) in table.rows" :key="r">
                <td v-for="(cell, c) in row" :key="c" :class="[ 
                  c === 0 ? 'kcol' : '', 
                  isNumeric(cell) ? classifyNumeric(cell) : '',
                  table.type === 'ratings' && c === 3 ? getRatingClass(cell) : ''
                ]">
                  {{ row[c] || cell }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import KeyIndicatorsTable from './KeyIndicatorsTable'
import MetricsSummary from './MetricsSummary.vue'
import LatestEvents from './LatestEvents.vue'
import EarningsPerShare from './EarningsPerShare.vue'
import LatestRatings from './LatestRatings'

interface LatestTipData {
  indicatorsTable?: {
    title?: string
    headers: string[]
    rows: any[]
  }
  metricsSummary?: string[]
  latestEvents?: {
    announcements?: string[]
    reports?: string[]
    dividends?: string[]
    specials?: string[]
  }
  additionalTables?: Array<{
    title: string
    type: string
    headers: string[]
    rows: any[]
  }>
}

const props = defineProps<{ data?: LatestTipData }>()

// 数值分类（正负颜色）
const isNumeric = (val: unknown) => {
  if (val == null) return false
  const s = String(val).trim()
  return /^[-+]?\d[\d,]*(\.\d+)?(%|亿|万|元)?$/.test(s)
}

const classifyNumeric = (val: unknown) => {
  const s = String(val).trim()
  if (/^\-/.test(s)) return 'num num-down'
  if (/^\+/.test(s)) return 'num num-up'
  return 'num'
}

// 评级颜色分类
const getRatingClass = (rating: string) => {
  const r = String(rating).trim()
  if (r.includes('买入')) return 'rating-buy'
  if (r.includes('增持')) return 'rating-add'
  if (r.includes('中性')) return 'rating-neutral'
  if (r.includes('减持') || r.includes('卖出')) return 'rating-sell'
  return ''
}

// 指标摘要解析
const splitMetricParts = (line: string) => {
  const parts: { text: string; type: string }[] = []
  const regex = /([-+]?\d[\d,.]*\d|[-+]?\d)(%|亿|万|元)?/g
  let lastIndex = 0
  let m: RegExpExecArray | null

  while ((m = regex.exec(line))) {
    if (m.index > lastIndex) parts.push({ text: line.slice(lastIndex, m.index), type: 'txt' })
    const raw = m[0]
    const isNeg = /^-/.test(raw) || /降|减少|下降/.test(line.slice(Math.max(0, m.index - 8), m.index + 8))
    const isPos = /^\+/.test(raw) || /增|增长|上升/.test(line.slice(Math.max(0, m.index - 8), m.index + 8))
    let cls = 'num'
    if (isNeg) cls = 'num-down'
    else if (isPos) cls = 'num-up'
    parts.push({ text: raw, type: cls })
    lastIndex = regex.lastIndex
  }
  if (lastIndex < line.length) parts.push({ text: line.slice(lastIndex), type: 'txt' })
  return parts
}
</script>

<style scoped>
.complex-table-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-title {
  margin: 0 0 12px;
  font-weight: 600;
  font-size: 15px;
  color: var(--el-text-color-primary);
  border-bottom: 2px solid var(--el-color-primary);
  padding-bottom: 6px;
}

/* 主要指标表格 */
.indicators-section .table-wrapper {
  position: relative;
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.indicators-section .complex-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  background: var(--el-fill-color-blank);
}

.indicators-section .complex-table thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  background: var(--el-fill-color-lighter);
  color: var(--el-text-color-regular);
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 1px solid var(--el-border-color-lighter);
  border-right: 1px solid var(--el-border-color-lighter);
  padding: 8px 12px;
  font-size: 13px;
}

.indicators-section .complex-table thead th:first-child,
.indicators-section .complex-table tbody td:first-child {
  position: sticky;
  left: 0;
  z-index: 4;
  background: var(--el-bg-color);
  box-shadow: 1px 0 0 0 var(--el-border-color-lighter);
}

.indicators-section .complex-table th:first-child,
.indicators-section .complex-table td:first-child {
  width: 30%;
  min-width: 160px;
}

.indicators-section .complex-table thead th:not(:first-child),
.indicators-section .complex-table tbody td:not(:first-child) {
  width: calc(70% / 6);
}

.indicators-section .complex-table tbody td {
  border-bottom: 1px solid var(--el-border-color-lighter);
  border-right: 1px solid var(--el-border-color-lighter);
  padding: 8px 12px;
  font-size: 13px;
}

.indicators-section .complex-table tbody tr:nth-child(odd) {
  background: var(--el-fill-color);
}

.indicators-section .complex-table tbody tr:hover {
  background: var(--el-fill-color-lighter);
}

/* 关键指标摘要 */
.metrics-section {
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  padding: 16px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

.metric-line {
  padding: 10px 12px;
  background: var(--el-fill-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  color: var(--el-text-color-primary);
  font-size: 13px;
  line-height: 1.6;
}

.metric-line .num {
  font-weight: 700;
  color: var(--el-text-color-primary);
  font-variant-numeric: tabular-nums;
}

.metric-line .num-up {
  font-weight: 800;
  color: #1a7f37;
  font-variant-numeric: tabular-nums;
}

.metric-line .num-down {
  font-weight: 800;
  color: #a61d24;
  font-variant-numeric: tabular-nums;
}

.metric-line .txt {
  opacity: 0.85;
}

/* 最新事项 */
.events-section {
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  padding: 16px;
}

.events-table .complex-table {
  width: 100%;
  border-collapse: collapse;
  background: transparent;
}

.events-table .complex-table tbody tr {
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.events-table .complex-table tbody tr:last-child {
  border-bottom: none;
}

.event-type {
  width: 120px;
  padding: 12px 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  background: var(--el-fill-color);
  border-right: 1px solid var(--el-border-color-lighter);
  vertical-align: top;
}

.event-content {
  padding: 12px 16px;
  color: var(--el-text-color-regular);
  line-height: 1.6;
}

.event-item {
  margin-bottom: 6px;
  padding: 4px 8px;
  background: var(--el-fill-color-lighter);
  border-radius: 4px;
  font-size: 12px;
}

.event-item:last-child {
  margin-bottom: 0;
}

/* 附加表格 */
.additional-tables-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.additional-table .table-wrapper {
  position: relative;
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.additional-table .complex-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  background: var(--el-fill-color-blank);
}

.additional-table .complex-table thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  background: var(--el-fill-color-lighter);
  color: var(--el-text-color-regular);
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 1px solid var(--el-border-color-lighter);
  border-right: 1px solid var(--el-border-color-lighter);
  padding: 8px 12px;
  font-size: 13px;
}

.additional-table .complex-table tbody td {
  border-bottom: 1px solid var(--el-border-color-lighter);
  border-right: 1px solid var(--el-border-color-lighter);
  padding: 8px 12px;
  font-size: 13px;
}

.additional-table .complex-table tbody tr:nth-child(odd) {
  background: var(--el-fill-color);
}

.additional-table .complex-table tbody tr:hover {
  background: var(--el-fill-color-lighter);
}

/* 评级表格特殊样式 */
.additional-table .complex-table.ratings th:first-child,
.additional-table .complex-table.ratings td:first-child {
  width: 15%;
}

.additional-table .complex-table.ratings th:nth-child(2),
.additional-table .complex-table.ratings td:nth-child(2) {
  width: 20%;
}

.additional-table .complex-table.ratings th:nth-child(3),
.additional-table .complex-table.ratings td:nth-child(3) {
  width: 25%;
}

.additional-table .complex-table.ratings th:nth-child(4),
.additional-table .complex-table.ratings td:nth-child(4) {
  width: 15%;
}

.additional-table .complex-table.ratings th:nth-child(5),
.additional-table .complex-table.ratings td:nth-child(5) {
  width: 25%;
}

/* 评级颜色 */
.rating-buy { color: #1a7f37; font-weight: 700; }
.rating-add { color: #0969da; font-weight: 700; }
.rating-neutral { color: #6b7280; font-weight: 700; }
.rating-sell { color: #a61d24; font-weight: 700; }

/* 通用样式 */
.kcol {
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.num, .th-num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.num-up {
  color: #1a7f37;
  font-weight: 700;
}

.num-down {
  color: #a61d24;
  font-weight: 700;
}
</style>
