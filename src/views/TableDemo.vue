<template>
  <div class="table-demo">
    <el-card>
      <template #header>
        <div class="header">通用表格组件演示</div>
      </template>
      <DataTable :rows="rows" :columns="columns" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DataTable from '../components/DataTable.vue'

const rows = ref(Array.from({ length: 137 }, (_, i) => ({
  id: i + 1,
  symbol: '000' + String(100 + i),
  name: `演示股票-${i + 1}`,
  price: (10 + Math.random() * 5).toFixed(2),
  volume: Math.floor(1e6 * Math.random()),
})))

const columns = ref([
  { key: 'id', title: 'ID', width: 80 },
  { key: 'symbol', title: '代码', width: 120 },
  { key: 'name', title: '名称', width: 180 },
  { key: 'price', title: '价格', width: 120 },
  { key: 'volume', title: '成交量', width: 140 },
])
</script>

<style scoped>
.table-demo { padding: 8px; }
.header { font-weight: 600; }
</style>
