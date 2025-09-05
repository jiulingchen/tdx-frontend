<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBacktestStore, type BacktestConfigPayload } from '../stores/backtest'

const router = useRouter()
const store = useBacktestStore()

const startDate = ref('')
const endDate = ref('')
const symbolsInput = ref('000001.SZ, 000002.SZ')
const paramKey = ref('')
const paramValue = ref('')
const paramSet = ref<Record<string, string | number | boolean>>({})
const running = ref(false)

const addParam = () => {
  const key = paramKey.value.trim()
  if (!key) return
  paramSet.value = { ...paramSet.value, [key]: paramValue.value }
  paramKey.value = ''
  paramValue.value = ''
}
const removeParam = (key: string) => {
  const next = { ...paramSet.value }
  delete next[key]
  paramSet.value = next
}

const onSubmit = async () => {
  const payload: BacktestConfigPayload = {
    date_range: { start: startDate.value, end: endDate.value },
    symbols: symbolsInput.value.split(',').map((s) => s.trim()).filter(Boolean),
    params: { ...paramSet.value },
  }
  running.value = true
  try {
    await store.runBacktest(payload)
    router.push({ name: 'backtest-results' })
  } finally {
    running.value = false
  }
}
</script>

<template>
  <div class="page">
    <h2>回测配置</h2>
    <div class="form-grid">
      <label>开始日期</label>
      <input type="date" v-model="startDate" />

      <label>结束日期</label>
      <input type="date" v-model="endDate" />

      <label>标的（逗号分隔）</label>
      <input type="text" v-model="symbolsInput" placeholder="如：000001.SZ, 000002.SZ" />
    </div>

    <h3>参数集</h3>
    <div class="param-row">
      <input class="param-key" v-model="paramKey" placeholder="参数名" />
      <input class="param-val" v-model="paramValue" placeholder="参数值（文本/数字/布尔）" />
      <button @click="addParam">添加参数</button>
    </div>
    <table v-if="Object.keys(paramSet).length" class="table">
      <thead>
        <tr><th>参数名</th><th>值</th><th>操作</th></tr>
      </thead>
      <tbody>
        <tr v-for="(v, k) in paramSet" :key="k">
          <td>{{ k }}</td>
          <td>{{ v }}</td>
          <td><button @click="removeParam(k)">移除</button></td>
        </tr>
      </tbody>
    </table>

    <div class="actions">
      <button :disabled="running" @click="onSubmit">{{ running ? '运行中...' : '运行回测' }}</button>
    </div>
  </div>
</template>

<style scoped>
.page { padding: 16px; }
.form-grid { display: grid; grid-template-columns: 160px 1fr; gap: 10px; align-items: center; max-width: 720px; }
.param-row { display: flex; gap: 8px; margin: 10px 0; }
.param-key, .param-val { flex: 1; padding: 6px 8px; border: 1px solid #ddd; border-radius: 6px; }
.table { width: 100%; border-collapse: collapse; margin-top: 8px; max-width: 720px; }
.table th, .table td { border: 1px solid #eee; padding: 6px 8px; text-align: left; }
.actions { margin-top: 12px; }
</style> 