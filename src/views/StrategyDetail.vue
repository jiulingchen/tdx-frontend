<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DynamicParamsForm from '../components/DynamicParamsForm.vue'
import '@/assets/styles/views/StrategyDetail.css'

// 使用动态导入获取 composable，避免直接依赖
const useStrategyDetailResult = ref<any>(null)

// 初始化 composable（通过动态导入，避免直接依赖）
onMounted(async () => {
  const strategyDetailModule = await import('@/modules/strategy/composables/strategyDetailComposable').catch(() => null)
  if (strategyDetailModule?.useStrategyDetail) {
    useStrategyDetailResult.value = strategyDetailModule.useStrategyDetail()
  }
})

const {
  name,
  loading,
  item,
  formModel,
  running,
  runError,
  signals,
  validateErrors,
  timelineRef,
  distRef,
  onSubmit,
  downloadJSON,
  downloadCSV
  // 移除了 renderCharts，因为它是内部自动调用的，不需要在模板中使用
} = useStrategyDetailResult.value || {
  name: ref(''),
  loading: ref(false),
  item: ref(null),
  formModel: ref({}),
  running: ref(false),
  runError: ref(null),
  signals: ref([]),
  validateErrors: ref([]),
  timelineRef: ref(null),
  distRef: ref(null),
  onSubmit: async () => {},
  downloadJSON: () => {},
  downloadCSV: () => {}
}
</script>

<template>
  <div class="page">
    <div v-if="loading" class="loading">加载中...</div>
    <template v-else>
      <div v-if="!item" class="empty">未找到策略：{{ name }}</div>
      <div v-else class="detail">
        <h2>{{ item.name }}</h2>
        <p class="desc">{{ item.description || '—' }}</p>
        <div class="meta">
          <span v-if="item.version">v{{ item.version }}</span>
          <span v-if="item.author">By {{ item.author }}</span>
          <span class="chip" :class="{ builtin: item.is_builtin }">{{ item.is_builtin ? '内置' : '插件' }}</span>
        </div>
        <div class="tags">
          <span v-for="t in item.tags || []" :key="t" class="tag">#{{ t }}</span>
        </div>
        <section v-if="item.params && Object.keys(item.params).length" class="box">
          <h3>参数</h3>
          <DynamicParamsForm :params="item.params" v-model="formModel" @submit="onSubmit" />
          <div v-if="validateErrors.length" class="error">
            <div v-for="(e, idx) in validateErrors" :key="idx">{{ e }}</div>
          </div>
        </section>

        <section class="box run-panel">
          <h3>运行面板</h3>
          <div class="tips">请在上方填写参数后点击“提交参数”触发运行。</div>
          <div class="state" v-if="running">正在运行...</div>
          <div class="error" v-if="runError">{{ runError }}</div>
          <div v-if="signals.length" class="results">
            <div class="actions">
              <button @click="downloadJSON">下载 JSON</button>
              <button @click="downloadCSV">下载 CSV</button>
            </div>
            <div class="charts">
              <div ref="timelineRef" class="chart"></div>
              <div ref="distRef" class="chart small"></div>
            </div>
            <table class="table">
              <thead>
                <tr>
                  <th>标的</th><th>市场</th><th>信号</th><th>置信度</th><th>时间</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(s, idx) in signals" :key="idx">
                  <td>{{ s.symbol }}</td>
                  <td>{{ s.market }}</td>
                  <td>{{ s.signal }}</td>
                  <td>{{ s.confidence ?? '' }}</td>
                  <td>{{ s.timestamp || '' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section v-if="item.examples && item.examples.length" class="box">
          <h3>示例</h3>
          <ul>
            <li v-for="(ex, idx) in item.examples" :key="idx">
              <span class="muted">{{ ex.title || '示例' }}：</span>
              <code>{{ JSON.stringify(ex.params) }}</code>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>
