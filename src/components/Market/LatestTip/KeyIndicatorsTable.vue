.latest-tip-section {
  background: #ffffff;
  border: 1px solid #e9ecef;
  border-radius: 16px;
  padding: 24px;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  position: relative;
  overflow: hidden;
}

.latest-tip-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #1a7f37, #0969da);
  border-radius: 2px 2px 0 0;
}

.latest-tip-section:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  transform: translateY(-3px);
  border-color: #dee2e6;
}

.section-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 20px 0;
  padding: 0 0 16px 0;
  position: relative;
  color: #1a1a1a;
  letter-spacing: 0.5px;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 40px;
  height: 3px;
  background: linear-gradient(90deg, #1a7f37, #0969da);
  border-radius: 2px;
}

.table-container {
  overflow-x: auto;
  border-radius: 12px;
  border: 1px solid #e9ecef;
  background: linear-gradient(to bottom, #fafbff, #f8f9fa);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.03);
}

.indicators-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 15px;
  min-width: 500px;
}

.indicators-table thead th {
  background: linear-gradient(145deg, #0969da, #1a7f37);
  color: #ffffff;
  font-weight: 600;
  padding: 18px 20px;
  text-align: left;
  border-bottom: none;
  letter-spacing: 0.3px;
  position: relative;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.indicators-table thead th.th-num {
  text-align: right;
}

.indicators-table thead th:first-child {
  border-top-left-radius: 12px;
}

.indicators-table thead th:last-child {
  border-top-right-radius: 12px;
}

.indicators-table tbody td {
  padding: 16px 20px;
  border-bottom: 1px solid #f1f3f4;
  color: #495057;
  transition: all 0.2s ease;
  font-variant-numeric: tabular-nums;
  position: relative;
}

.indicators-table tbody td.kcol {
  font-weight: 600;
  color: #1a1a1a;
  background-color: rgba(9, 105, 218, 0.03);
}

.indicators-table tbody tr:last-child td {
  border-bottom: none;
}

.indicators-table tbody tr:nth-child(odd) {
  background: #ffffff;
}

.indicators-table tbody tr:nth-child(even) {
  background: #f8fafc;
}

.indicators-table tbody tr:hover {
  background: linear-gradient(to right, #e7f3ff, #f0f8ff);
  transform: scale(1.005);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  z-index: 1;
}

.indicators-table tbody tr:hover td.kcol {
  font-weight: 700;
  background-color: rgba(9, 105, 218, 0.08);
}

.indicators-table .num-up {
  color: #1a7f37;
  font-weight: 700;
}

.indicators-table .num-down {
  color: #a61d24;
  font-weight: 700;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .latest-tip-section {
    padding: 20px;
  }
  
  .indicators-table thead th,
  .indicators-table tbody td {
    padding: 14px 16px;
    font-size: 14px;
  }
  
  .section-title {
    font-size: 18px;
  }
  
  .table-container {
    border-radius: 10px;
  }
}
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
    }
  }
}
<template>
  <div class="latest-tip-section">
    <h4 class="section-title">{{ data.title || '主要指标' }}</h4>
    <div class="table-container">
      <table class="indicators-table">
        <thead>
          <tr>
            <th v-for="(header, i) in data.headers" :key="i" :class="{ 'th-num': i > 0 }">{{ header }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, r) in data.rows" :key="r">
            <td v-for="(cell, c) in row" :key="c" :class="[ c === 0 ? 'kcol' : '', isNumeric(cell) ? classifyNumeric(cell) : '' ]">
              {{ row[c] || cell }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script src="./KeyIndicatorsTable/index.js"></script>

<style scoped src="./KeyIndicatorsTable/index.css"></style>