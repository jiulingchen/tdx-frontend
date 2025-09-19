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

.ratings-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 15px;
}

.ratings-table thead th {
  background: linear-gradient(145deg, #f8f9fa, #e9ecef);
  color: #1a1a1a;
  font-weight: 700;
  padding: 16px 20px;
  text-align: left;
  border-bottom: 1px solid #dee2e6;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  letter-spacing: 0.3px;
}

.ratings-table thead th.th-num {
  text-align: right;
}

.ratings-table tbody td {
  padding: 16px 20px;
  border-bottom: 1px solid #f1f3f4;
  color: #495057;
  transition: all 0.2s ease;
  font-variant-numeric: tabular-nums;
}

.ratings-table tbody td.kcol {
  font-weight: 600;
  color: #1a1a1a;
}

.ratings-table tbody tr:last-child td {
  border-bottom: none;
}

.ratings-table tbody tr:nth-child(odd) {
  background: #f8f9fa;
}

.ratings-table tbody tr:nth-child(even) {
  background: #ffffff;
}

.ratings-table tbody tr:hover {
  background: #e7f3ff;
  transform: scale(1.005);
}

.ratings-table tbody tr:hover td.kcol {
  font-weight: 700;
}

.ratings-table .num-up {
  color: #1a7f37;
  font-weight: 700;
}

.ratings-table .num-down {
  color: #a61d24;
  font-weight: 700;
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

/* 响应式调整 */
@media (max-width: 768px) {
  .latest-tip-section {
    padding: 20px;
  }
  
  .ratings-table thead th,
  .ratings-table tbody td {
    padding: 12px 14px;
    font-size: 14px;
  }
  
  .section-title {
    font-size: 18px;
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
<template>
  <div class="latest-tip-section">
    <h4 class="section-title">{{ data.title || '最新评级' }}</h4>
    <table class="ratings-table">
      <thead>
        <tr>
          <th v-for="(header, i) in data.headers" :key="i" :class="{ 'th-num': i > 0 && i !== 3 }">{{ header }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, r) in data.rows" :key="r">
          <td v-for="(cell, c) in row" :key="c" :class="[ 
            c === 0 ? 'kcol' : '', 
            isNumeric(cell) ? classifyNumeric(cell) : '',
            c === 3 ? getRatingClass(cell) : ''
          ]">
            {{ row[c] || cell }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script src="./LatestRatings/index.js"></script>

<style scoped src="./LatestRatings/index.css"></style>