import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const views = [
  // 因子计算层
  { name: 'FactorDatabase', key: 'modules.factor_database', icon: '🗃️' },
  { name: 'FactorQuality', key: 'modules.factor_quality', icon: '\ud83d\udcca' },
  { name: 'PerformanceMonitor', key: 'modules.performance', icon: '\ud83d\udcc8' },
  
  // 智能分析层
  { name: 'FactorSelection', key: 'modules.factor_selection', icon: '\ud83c\udfaf' },
  { name: 'AdaptiveModel', key: 'modules.adaptive_model', icon: '\ud83d\udd04' },
  { name: 'IntelligentDiscovery', key: 'modules.intelligent_discovery', icon: '\ud83e\udde0' },
  
  // 策略执行层
  { name: 'FactorSignal', key: 'modules.factor_signal', icon: '\ud83d\udce1' },
  { name: 'FactorPortfolioStrategy', key: 'modules.factor_portfolio_strategy', icon: '\ud83d\udcbc' },
  { name: 'MultiFactorOptimizer', key: 'modules.multi_factor_optimizer', icon: '⚡' },
  
  // 风险管理层
  { name: 'FactorCorrelation', key: 'modules.factor_correlation', icon: '\ud83d\udd17' },
  { name: 'PerformanceAttribution', key: 'modules.performance_attribution', icon: '\ud83d\udcca' },
  { name: 'FactorRiskParity', key: 'modules.factor_risk_parity', icon: '⚖️' },
  { name: 'CrossMarketArbitrage', key: 'modules.cross_market_arbitrage', icon: '\ud83c\udf10' },
  
  // 系统支撑层
  { name: 'StreamingService', key: 'modules.streaming', icon: '\ud83d\udcab' },
  { name: 'MultiMarketAdapter', key: 'modules.multi_market', icon: '\ud83c\udf0d' },
  { name: 'ErrorMonitoring', key: 'modules.errors', icon: '\ud83d\udd0d' },
  { name: 'FactorMicrostructure', key: 'modules.factor_microstructure', icon: '\ud83d\udd2c' },
  { name: 'FactorTimeSeriesForecast', key: 'modules.factor_time_series_forecast', icon: '\ud83d\udcc8' }
];

const template = (name, key, icon) => `<template>
  <div class="${name.toLowerCase()}-page">
    <div class="page-header">
      <h1 class="page-title">
        <span class="title-icon">${icon}</span>
        {{ $t('${key}.title') }}
      </h1>
      <p class="page-description">{{ $t('${key}.description') }}</p>
    </div>

    <div class="page-content">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-card class="feature-card">
            <template #header>
              <div class="card-header">
                <span class="card-icon">${icon}</span>
                <span>{{ $t('${key}.title') }}</span>
              </div>
            </template>
            <div class="coming-soon">
              <div class="coming-soon-icon">🚧</div>
              <h3>{{ $t('common.loading') }}</h3>
              <p>{{ $t('${key}.description') }}</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

onMounted(() => {
  // 页面初始化逻辑
})
</script>

<style scoped>
.${name.toLowerCase()}-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  display: flex;
  align-items: center;
  font-size: 28px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin: 0 0 8px 0;
}

.title-icon {
  margin-right: 12px;
  font-size: 32px;
}

.page-description {
  color: var(--el-text-color-regular);
  font-size: 16px;
  margin: 0;
}

.feature-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  font-weight: 600;
}

.card-icon {
  margin-right: 8px;
  font-size: 18px;
}

.coming-soon {
  text-align: center;
  padding: 60px 20px;
  color: var(--el-text-color-secondary);
}

.coming-soon-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.coming-soon h3 {
  margin: 0 0 8px 0;
  color: var(--el-text-color-primary);
}

.coming-soon p {
  margin: 0;
  font-size: 14px;
}
</style>`;

const viewsDir = path.join(__dirname, '../src/views');

views.forEach(view => {
  const content = template(view.name, view.key, view.icon);
  const filePath = path.join(viewsDir, `${view.name}.vue`);
  
  fs.writeFileSync(filePath, content);
  console.log(`Created ${view.name}.vue`);
});

console.log('All view files generated successfully!');
