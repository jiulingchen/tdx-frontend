<template>
  <div class="latest-tip-section">
    <h4 class="section-title">{{ data.title || '最新评级' }}</h4>
    <div class="table-container">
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
              {{ cell }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLatestRatings } from '@/modules/market/latestRatings'

const props = defineProps<{
  data: {
    title?: string
    headers: string[]
    rows: any[]
  }
}>()

const {
  isNumeric,
  classifyNumeric,
  getRatingClass
} = useLatestRatings(props)
</script>

<style scoped>
.latest-tip-section {
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 20px;
}

.latest-tip-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.latest-tip-section:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  transform: translateY(-3px);
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #2d3d50;
  margin: 0;
  letter-spacing: 0.5px;
  padding: 20px 24px 16px;
}

.table-container {
  padding: 0 24px 24px;
  overflow-x: auto;
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  background: linear-gradient(to bottom, #ffffff, #fafbff);
}

.ratings-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 15px;
  background-color: #ffffff;
  border-radius: 10px;
  overflow: hidden;
}

.ratings-table thead th {
  background: linear-gradient(135deg, #0969da, #1a7f37);
  color: #ffffff;
  font-weight: 700;
  padding: 20px 24px;
  text-align: left;
  border-bottom: none;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-size: 14px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.1);
}

.ratings-table thead th:first-child {
  border-top-left-radius: 10px;
}

.ratings-table thead th:last-child {
  border-top-right-radius: 10px;
}

.ratings-table thead th.th-num {
  text-align: right;
}

.ratings-table tbody td {
  padding: 20px 24px;
  border-bottom: 1px solid #f0f4f9;
  color: #606266;
  transition: all 0.2s ease;
  font-variant-numeric: tabular-nums;
}

.ratings-table tbody td.kcol {
  font-weight: 700;
  color: #2d3d50;
  white-space: nowrap;
  position: sticky;
  left: 0;
  background: linear-gradient(to right, rgba(64, 158, 255, 0.05), transparent);
  z-index: 5;
  font-size: 16px;
}

.ratings-table tbody tr:last-child td {
  border-bottom: none;
}

.ratings-table tbody tr:hover {
  background: linear-gradient(to right, #e7f3ff, #f0f8ff);
  transform: scale(1.005);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);
  z-index: 1;
  border-radius: 8px;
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
  padding: 4px 12px;
  border-radius: 20px;
}

.rating-add { 
  color: #0969da;
  font-weight: 700;
  background-color: rgba(9, 105, 218, 0.1);
  padding: 4px 12px;
  border-radius: 20px;
}

.rating-neutral { 
  color: #6b7280;
  font-weight: 700;
  background-color: rgba(107, 114, 128, 0.1);
  padding: 4px 12px;
  border-radius: 20px;
}

.rating-sell { 
  color: #a61d24;
  font-weight: 700;
  background-color: rgba(166, 29, 36, 0.1);
  padding: 4px 12px;
  border-radius: 20px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .latest-tip-section {
    border-radius: 12px;
    margin-bottom: 16px;
  }
  
  .latest-tip-section::before {
    height: 3px;
  }
  
  .section-title {
    font-size: 18px;
    padding: 16px 20px 12px;
  }
  
  .table-container {
    padding: 0 16px 16px;
    border-radius: 10px;
  }
  
  .ratings-table thead th,
  .ratings-table tbody td {
    padding: 16px 20px;
    font-size: 14px;
  }
  
  .ratings-table tbody td.kcol {
    font-size: 15px;
  }
  
  .rating-buy,
  .rating-add,
  .rating-neutral,
  .rating-sell {
    padding: 3px 10px;
  }
}
</style>