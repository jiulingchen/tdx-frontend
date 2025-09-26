<script setup lang="ts">
import { useBacktestResults } from '@/modules/strategy/composables/backtestResultsComposable'
import '@/assets/styles/views/BacktestResults.css'

const {
  store,
  chartRef,
  ddRef,
  distRef,
  res,
  metrics,
  render,
  resize
} = useBacktestResults()
</script>

<template>
  <div class="page">
    <h2>回测结果</h2>
    <div v-if="!store.result" class="empty">暂无结果，请先在"回测配置"运行回测。</div>
    <template v-else>
      <div class="metrics">
        <div class="m-item"><div class="k">年化收益</div><div class="v">{{ metrics?.annReturn }}%</div></div>
        <div class="m-item"><div class="k">最大回撤</div><div class="v">{{ metrics?.maxDD }}%</div></div>
        <div class="m-item"><div class="k">夏普比率</div><div class="v">{{ metrics?.sharpe }}</div></div>
        <div class="m-item"><div class="k">胜率</div><div class="v">{{ metrics?.winRate }}%</div></div>
      </div>
      <div class="grid">
        <div class="card">
          <h3>收益曲线</h3>
          <div ref="chartRef" class="chart"></div>
        </div>
        <div class="card">
          <h3>回撤</h3>
          <div ref="ddRef" class="chart"></div>
        </div>
        <div class="card">
          <h3>收益分布</h3>
          <div ref="distRef" class="chart"></div>
        </div>
      </div>
    </template>
  </div>
</template>
