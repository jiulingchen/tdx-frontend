<template>
  <div class="factors-page">
    <el-row :gutter="12">
      <el-col :span="6">
        <el-card>
          <template #header>
            <div class="toolbar">
              <el-input v-model="keyword" placeholder="搜索因子..." clearable />
            </div>
          </template>
          <el-scrollbar height="560px">
            <el-menu :default-active="activeFactor" class="factor-menu" @select="onSelectFactor">
              <template v-for="(group, idx) in filteredGroups" :key="idx">
                <el-sub-menu :index="`g-${idx}`">
                  <template #title>{{ group.name || '未分组' }}</template>
                  <el-menu-item v-for="f in group.factors" :key="f" :index="f">{{ f }}</el-menu-item>
                </el-sub-menu>
              </template>
            </el-menu>
          </el-scrollbar>
        </el-card>
      </el-col>
      <el-col :span="18">
        <el-card>
          <template #header>
            <div class="toolbar">
              <div class="title">{{ activeFactor || '请选择因子' }}</div>
              <div class="actions">
                <el-date-picker v-model="btRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" class="mr8" />
                <el-input v-model="btSymbol" placeholder="标的，如 000001" style="width: 160px;" class="mr8" />
                <el-button type="primary" :disabled="!activeFactor" :loading="btLoading" @click="runPreview">预览回测</el-button>
              </div>
            </div>
          </template>

          <div v-if="activeFactor">
            <el-alert v-if="profile?.description" :title="profile.description" type="info" show-icon class="mb12" />

            <div class="section">
              <h4>计算参数</h4>
              <DynamicParamsForm v-if="paramSchema" :schema="paramSchema" @change="onParamsChange" />
              <div v-else class="placeholder">无参数或加载中...</div>
            </div>

            <div class="section">
              <h4>回测片段预览</h4>
              <div ref="equityRef" class="chart"></div>
            </div>

            <div class="section">
              <h4>性能指标</h4>
              <el-descriptions :column="3" border>
                <el-descriptions-item label="年化收益">{{ metrics.annReturn }}%</el-descriptions-item>
                <el-descriptions-item label="最大回撤">{{ metrics.maxDD }}%</el-descriptions-item>
                <el-descriptions-item label="夏普比率">{{ metrics.sharpe }}</el-descriptions-item>
                <el-descriptions-item label="IC(均值)">{{ metrics.ic }}</el-descriptions-item>
                <el-descriptions-item label="IR">{{ metrics.ir }}</el-descriptions-item>
                <el-descriptions-item label="胜率">{{ metrics.winRate }}%</el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
          <div v-else class="empty">从左侧选择因子查看详情</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { factorApi } from '../api/factor'
import DynamicParamsForm from '../components/DynamicParamsForm.vue'

const keyword = ref('')
const groups = ref<{ name: string; factors: string[] }[]>([])
const activeFactor = ref('')

const filteredGroups = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return groups.value
  return groups.value
    .map(g => ({ name: g.name, factors: g.factors.filter(f => f.toLowerCase().includes(k)) }))
    .filter(g => g.factors.length > 0)
})

const profile = ref<{ description?: string; params?: any } | null>(null)
const paramSchema = computed(() => profile.value?.params || null)
const paramsState = ref<Record<string, any>>({})
function onParamsChange(v: Record<string, any>) { paramsState.value = v }

const btRange = ref<[Date, Date] | null>(null)
const btSymbol = ref('000001')
const btLoading = ref(false)
const equityRef = ref<HTMLDivElement | null>(null)
let equityChart: echarts.ECharts | null = null

const metrics = ref({ annReturn: 0, maxDD: 0, sharpe: 0, ic: 0, ir: 0, winRate: 0 })

async function loadGroups() {
  try {
    const data = await factorApi.listClassifications().catch(() => null)
    // 兼容结构：[{name, factors}] 或 {classifications:[{...}]}
    const list = Array.isArray(data) ? data : (data?.classifications || [])
    groups.value = list.map((g: any) => ({ name: g.name || g.class || g.category || '默认', factors: g.factors || g.items || [] }))
    if (!activeFactor.value && groups.value[0]?.factors?.[0]) {
      activeFactor.value = groups.value[0].factors[0]
      await loadProfile()
    }
  } catch (e) { console.error(e) }
}

async function loadProfile() {
  profile.value = null
  if (!activeFactor.value) return
  try {
    const data = await factorApi.profile(activeFactor.value).catch(() => null)
    profile.value = data || { description: `${activeFactor.value} 因子`, params: null }
  } catch (e) { console.error(e) }
}

function renderEquity(dates: string[], eq: number[]) {
  if (!equityRef.value) return
  if (!equityChart) equityChart = echarts.init(equityRef.value)
  equityChart.setOption({
    animation: false,
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    dataZoom: [{ type: 'inside' }, { type: 'slider' }],
    series: [{ type: 'line', data: eq, name: 'Equity', showSymbol: false }],
  })
}

function calcMetricsFromEquity(eq: number[]) {
  if (eq.length < 2) return { annReturn: 0, maxDD: 0, sharpe: 0, ic: 0, ir: 0, winRate: 0 }
  const rets = eq.slice(1).map((v, i) => (v / eq[i]) - 1)
  let peak = eq[0], maxDD = 0
  eq.forEach(v => { peak = Math.max(peak, v); maxDD = Math.min(maxDD, (v / peak) - 1) })
  const mean = rets.reduce((s, v) => s + v, 0) / rets.length
  const std = Math.sqrt(rets.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / (rets.length || 1))
  const sharpe = std > 0 ? (mean / std) * Math.sqrt(252) : 0
  const annReturn = Math.pow(1 + mean, Math.min(rets.length, 252)) - 1
  const winRate = (rets.filter(v => v > 0).length / rets.length) * 100
  // IC/IR 这里使用占位（实际应与目标收益或横截面收益相关计算）
  const ic = 0.05
  const ir = ic / 0.02
  return { annReturn: +(annReturn * 100).toFixed(2), maxDD: +(-maxDD * 100).toFixed(2), sharpe: +sharpe.toFixed(2), ic: +ic.toFixed(3), ir: +ir.toFixed(2), winRate: +winRate.toFixed(2) }
}

async function runPreview() {
  if (!activeFactor.value) return
  btLoading.value = true
  try {
    // 这里可对接后端回测接口；先做降级：基于随机收益生成演示净值曲线
    const days = 120
    const dates: string[] = []
    const eq: number[] = [1]
    let now = Date.now() - days * 86400000
    for (let i = 0; i < days; i++) {
      now += 86400000
      dates.push(new Date(now).toISOString().slice(0, 10))
      const r = (Math.random() - 0.45) / 100 // 约 0.55 胜率
      eq.push(eq[eq.length - 1] * (1 + r))
    }
    renderEquity(dates, eq)
    metrics.value = calcMetricsFromEquity(eq)
  } catch (e) { console.error(e) }
  finally { btLoading.value = false }
}

function onSelectFactor(f: string) {
  activeFactor.value = f
}

watch(activeFactor, async () => {
  await loadProfile()
})

onMounted(async () => {
  await loadGroups()
})

onBeforeUnmount(() => {
  if (equityChart) { equityChart.dispose(); equityChart = null }
})
</script>

<style scoped>
.factors-page { padding: 8px; }
.toolbar { display: flex; align-items: center; gap: 8px; }
.title { font-weight: 600; font-size: 16px; }
.actions { margin-left: auto; display: flex; align-items: center; }
.mr8 { margin-right: 8px; }
.mb12 { margin-bottom: 12px; }
.section { margin-top: 16px; }
.factor-menu { border-right: none; }
.chart { width: 100%; height: 300px; }
.empty { color: var(--el-text-color-secondary); padding: 24px 0; }
.placeholder { color: var(--el-text-color-secondary); }
</style> 