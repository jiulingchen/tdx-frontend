<script setup lang="ts">
import { ref, onMounted } from 'vue'
import '@/assets/styles/views/BacktestConfig.css'

// 使用动态导入获取 composable，避免直接依赖
const useBacktestConfigResult = ref<any>(null)

// 初始化 composable（通过动态导入，避免直接依赖）
onMounted(async () => {
  const backtestConfigModule = await import('@/modules/strategy/composables/backtestConfigComposable').catch(() => null)
  if (backtestConfigModule?.useBacktestConfig) {
    useBacktestConfigResult.value = backtestConfigModule.useBacktestConfig()
  }
})

const {
  startDate,
  endDate,
  symbolsInput,
  paramKey,
  paramValue,
  paramSet,
  running,
  addParam,
  removeParam,
  onSubmit
} = useBacktestConfigResult.value || {
  startDate: ref(''),
  endDate: ref(''),
  symbolsInput: ref(''),
  paramKey: ref(''),
  paramValue: ref(''),
  paramSet: ref([]),
  running: ref(false),
  addParam: () => {},
  removeParam: () => {},
  onSubmit: async () => {}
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
