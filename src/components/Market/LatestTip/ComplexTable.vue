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
.indicators-section {
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.indicators-section:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.indicators-section .section-title {
  font-size: 18px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid linear-gradient(90deg, #409eff, #6495ed);
  position: relative;
}

.indicators-section .section-title::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 60px;
  height: 2px;
  background: linear-gradient(90deg, #409eff, #6495ed);
  border-radius: 2px;
}

.indicators-section .table-wrapper {
  position: relative;
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.indicators-section .complex-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  background: var(--el-fill-color-blank);
  border-radius: 8px;
  overflow: hidden;
}

.indicators-section .complex-table thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  background: linear-gradient(145deg, #f5f7fa, #e4e7ed);
  color: #303133;
  font-weight: 700;
  white-space: nowrap;
  border-bottom: 1px solid #dcdfe6;
  border-right: 1px solid #dcdfe6;
  padding: 12px 16px;
  font-size: 14px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.03);
}

.indicators-section .complex-table thead th:first-child {
  position: sticky;
  left: 0;
  z-index: 4;
  background: linear-gradient(145deg, #f5f7fa, #e4e7ed);
  box-shadow: 3px 0 6px rgba(0, 0, 0, 0.05);
  text-align: left;
  border-radius: 8px 0 0 0;
}

.indicators-section .complex-table th:first-child,
.indicators-section .complex-table td:first-child {
  width: 30%;
  min-width: 180px;
}

.indicators-section .complex-table thead th:not(:first-child),
.indicators-section .complex-table tbody td:not(:first-child) {
  width: calc(70% / 6);
  text-align: right;
}

.indicators-section .complex-table tbody td {
  border-bottom: 1px solid #e4e7ed;
  border-right: 1px solid #e4e7ed;
  padding: 12px 16px;
  font-size: 14px;
  transition: background-color 0.2s ease;
}

.indicators-section .complex-table tbody td:first-child {
  position: sticky;
  left: 0;
  z-index: 2;
  background: var(--el-bg-color);
  box-shadow: 3px 0 6px rgba(0, 0, 0, 0.03);
  font-weight: 600;
  color: #303133;
}

.indicators-section .complex-table tbody tr:nth-child(odd) {
  background: #fafafa;
}

.indicators-section .complex-table tbody tr:nth-child(even) {
  background: #ffffff;
}

.indicators-section .complex-table tbody tr:hover {
  background: #f0f7ff;
}

.indicators-section .complex-table tbody tr:hover td:first-child {
  background: #f0f7ff;
  font-weight: 700;
}

/* 关键指标摘要 */
.metrics-section {
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.metrics-section:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.metrics-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.metric-line {
  padding: 14px 16px;
  background: linear-gradient(145deg, #f8f9fa, #ffffff);
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  color: var(--el-text-color-primary);
  font-size: 14px;
  line-height: 1.6;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.03);
  transition: all 0.3s ease;
}

.metric-line:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transform: translateY(-1px);
  border-color: #dcdfe6;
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
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.events-section:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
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
  padding: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  background: linear-gradient(145deg, #f5f7fa, #e4e7ed);
  border-right: 1px solid var(--el-border-color-lighter);
  vertical-align: top;
  border-radius: 6px 0 0 6px;
}

.event-content {
  padding: 16px;
  color: var(--el-text-color-regular);
  line-height: 1.7;
}

.event-item {
  margin-bottom: 8px;
  padding: 10px 14px;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 13px;
  border-left: 4px solid #409eff;
  transition: all 0.3s ease;
}

.event-item:hover {
  background: #f0f7ff;
  transform: translateX(2px);
}

.event-item:last-child {
  margin-bottom: 0;
}

/* 附加表格 */
.additional-tables-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.additional-table {
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.additional-table:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.additional-table .section-title {
  font-size: 16px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.additional-table .table-wrapper {
  position: relative;
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.additional-table .complex-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  background: var(--el-fill-color-blank);
  border-radius: 8px;
  overflow: hidden;
}

.additional-table .complex-table thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  background: linear-gradient(145deg, #f5f7fa, #e4e7ed);
  color: #303133;
  font-weight: 700;
  white-space: nowrap;
  border-bottom: 1px solid #dcdfe6;
  border-right: 1px solid #dcdfe6;
  padding: 12px 16px;
  font-size: 14px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.03);
}

.additional-table .complex-table thead th:first-child {
  border-radius: 8px 0 0 0;
}

.additional-table .complex-table tbody td {
  border-bottom: 1px solid #e4e7ed;
  border-right: 1px solid #e4e7ed;
  padding: 12px 16px;
  font-size: 14px;
  transition: background-color 0.2s ease;
}

.additional-table .complex-table tbody tr:nth-child(odd) {
  background: #fafafa;
}

.additional-table .complex-table tbody tr:nth-child(even) {
  background: #ffffff;
}

.additional-table .complex-table tbody tr:hover {
  background: #f0f7ff;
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
.rating-buy { 
  color: #1a7f37; 
  font-weight: 700;
  background-color: rgba(26, 127, 55, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.rating-add { 
  color: #0969da; 
  font-weight: 700;
  background-color: rgba(9, 105, 218, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.rating-neutral { 
  color: #6b7280; 
  font-weight: 700;
  background-color: rgba(107, 114, 128, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.rating-sell { 
  color: #a61d24; 
  font-weight: 700;
  background-color: rgba(166, 29, 36, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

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

/* 响应式调整 */
@media (max-width: 768px) {
  .indicators-section,
  .metrics-section,
  .events-section,
  .additional-table {
    padding: 16px;
  }
  
  .indicators-section .complex-table thead th,
  .indicators-section .complex-table tbody td,
  .additional-table .complex-table thead th,
  .additional-table .complex-table tbody td {
    padding: 10px 12px;
    font-size: 13px;
  }
  
  .event-type {
    width: 100px;
    padding: 12px;
  }
  
  .event-content {
    padding: 12px;
  }
  
  .event-item {
    padding: 8px 12px;
    font-size: 12px;
  }
  
  .metric-line {
    padding: 12px 14px;
    font-size: 13px;
  }
}
</style>

<template>
  <div class="complex-table-container" v-if="data">
    <!-- 主要指标表格 -->
    <div v-if="data.indicatorsTable" class="indicators-section">
      <h4 class="section-title">{{ data.indicatorsTable.title || '主要指标' }}</h4>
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
              <td class="event-type">💰 分红派息</td>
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
  
  <!-- 空状态 -->
  <div v-else class="empty-state">
    <p>暂无数据</p>
  </div>
</template>

<script>
export default {
  props: {
    data: {
      type: Object,
      required: true
    }
  },
  methods: {
    isNumeric(value) {
      return !isNaN(value) && value !== '';
    },
    classifyNumeric(value) {
      if (value > 0) return 'num-up';
      if (value < 0) return 'num-down';
      return '';
    },
    splitMetricParts(line) {
      const parts = line.split(/(\d+)/);
      return parts.map(part => ({
        type: this.isNumeric(part) ? 'num' : 'txt',
        text: part
      }));
    },
    getRatingClass(rating) {
      switch (rating) {
        case '买入':
          return 'rating-buy';
        case '增持':
          return 'rating-add';
        case '中性':
          return 'rating-neutral';
        case '卖出':
          return 'rating-sell';
        default:
          return '';
      }
    }
  }
}

</script>
