<script setup lang="ts">
import {usePortfolioOptimization} from '@/modules/portfolio'
import '@/assets/styles/views/PortfolioOptimization.css'

// 使用组合式函数
const {
  riskParity,
  frontier,
  weightsChart,
  frontierChart,
  gen
} = usePortfolioOptimization()
</script>

<template>
  <div class="portfolio-page">
    <h2 class="page-title">组合优化展示</h2>

    <div class="metrics">
      <div class="m-item">
        <div class="k">组合夏普</div>
        <div class="v">1.24</div>
      </div>
      <div class="m-item">
        <div class="k">最大回撤</div>
        <div class="v">-8.7%</div>
      </div>
      <div class="m-item">
        <div class="k">年化收益</div>
        <div class="v">15.3%</div>
      </div>
      <div class="m-item">
        <div class="k">跟踪误差</div>
        <div class="v">3.2%</div>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <h3>风险平价权重</h3>
        <div ref="weightsChart" class="chart"></div>
        <div class="weights">
          <div v-for="w in riskParity" :key="w.symbol" class="wrow">
            <div class="label">{{ w.symbol }}</div>
            <div class="barwrap"><div class="bar" :style="{ width: `${w.w*100}%` }"></div></div>
            <div class="val">{{ (w.w*100).toFixed(1) }}%</div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>多因子优化前沿</h3>
        <div ref="frontierChart" class="chart"></div>
      </div>

      <div class="card">
        <h3>权重分配详情</h3>
        <table class="table">
          <thead>
            <tr><th>标的</th><th>权重</th><th>贡献度</th></tr>
          </thead>
          <tbody>
            <tr v-for="w in riskParity" :key="w.symbol">
              <td>{{ w.symbol }}</td>
              <td>{{ (w.w*100).toFixed(1) }}%</td>
              <td>{{ (w.w*Math.random()*100).toFixed(1) }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
