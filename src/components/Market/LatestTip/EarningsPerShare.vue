<template>
  <div class="latest-tip-section">
    <!-- 调试信息 -->
    <div v-if="false" style="background: #ffeb3b; padding: 10px; margin-bottom: 10px; border-radius: 5px;">
      <h5>调试信息:</h5>
      <p>数据: {{ JSON.stringify(data, null, 2) }}</p>
    </div>

    <h4 class="section-title">{{ data.title || '近五年每股收益对比' }}</h4>
    <div class="table-container">
      <table class="earnings-table">
        <thead>
          <tr>
            <th v-for="(header, i) in data.headers" :key="i" :class="{ 'th-num': i > 0 }">{{ header }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, r) in data.rows" :key="r" class="data-row" @click="onRowClick(row, r)">
            <td v-for="(cell, c) in row" :key="c" :class="[
              c === 0 ? 'kcol' : '',
              isNumeric(cell) ? classifyNumeric(cell) : ''
            ]">
              {{ formatCell(cell) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="table-footer" v-if="data.rows && data.rows.length > 0">
      <div class="data-info">
        共 {{ data.rows.length }} 行数据
      </div>
    </div>
  </div>
</template>

<script src="./EarningsPerShare/index.js"></script>
<style scoped src="./EarningsPerShare/index.css"></style>
