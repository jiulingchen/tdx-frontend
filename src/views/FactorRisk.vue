<script setup lang="ts">
import { useFactorRisk } from '@/modules/factor/composables/factorRiskComposable'
import '@/assets/styles/views/FactorRisk.css'

const {
  factors,
  assets,
  heatmap,
  icSeries,
  corr,
  varChart,
  gen,
  renderVaR,
  resize
} = useFactorRisk()
</script>

<template>
  <div class="page">
    <h2>因子暴露与风控指标</h2>

    <div class="metrics">
      <div class="m-item">
        <div class="k">最大回撤</div>
        <div class="v">-12.5%</div>
      </div>
      <div class="m-item">
        <div class="k">VaR(95%)</div>
        <div class="v">-2.3%</div>
      </div>
      <div class="m-item">
        <div class="k">CVaR(95%)</div>
        <div class="v">-3.8%</div>
      </div>
      <div class="m-item">
        <div class="k">信息比率</div>
        <div class="v">0.85</div>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <h3>因子暴露热力图</h3>
        <div class="heat">
          <div class="row head">
            <div class="cell empty"></div>
            <div class="cell head" v-for="f in factors" :key="f">{{ f }}</div>
          </div>
          <div class="row" v-for="a in assets" :key="a">
            <div class="cell head">{{ a }}</div>
            <div class="cell" v-for="f in factors" :key="f"
                 :style="{ background: `rgba(59,130,246,${(heatmap.find(h=>h.row===a && h.col===f)?.value ?? 0 + 1)/2})` }">
              {{ heatmap.find(h=>h.row===a && h.col===f)?.value ?? 0 }}
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>IC 序列</h3>
        <div class="chart">
          <svg viewBox="0 0 400 160">
            <polyline :points="icSeries.map((p, i) => `${(i/(icSeries.length-1))*400},${80 - p.ic*300}`).join(' ')" fill="none" stroke="#10b981" stroke-width="2" />
          </svg>
        </div>
      </div>

      <div class="card">
        <h3>因子相关矩阵</h3>
        <table class="table">
          <thead>
            <tr>
              <th></th>
              <th v-for="f in factors" :key="f">{{ f }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in corr" :key="i">
              <td class="head">{{ factors[i] }}</td>
              <td v-for="(v, j) in row" :key="j" :class="['val', { diag: i===j }]">{{ v.toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <h3>风险分布 (VaR/CVaR)</h3>
        <div ref="varChart" class="chart"></div>
      </div>
    </div>
  </div>
</template>
