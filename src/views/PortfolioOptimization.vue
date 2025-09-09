<script setup lang="ts">
import { usePortfolioOptimization } from './PortfolioOptimization.ts'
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

<style scoped>
.portfolio-page {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4edf9 100%);
  min-height: 100vh;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  color: #2c3e50;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: relative;
  padding-bottom: 12px;
  letter-spacing: 1px;
  margin-bottom: 24px;
}

.page-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.4);
}

.metrics {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
}

.m-item {
  border-radius: 18px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.m-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.m-item:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
}

.m-item .k {
  color: #909399;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}

.m-item .v {
  font-size: 24px;
  font-weight: 800;
  color: #2c3e50;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  letter-spacing: -0.5px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 24px;
}

.card {
  border-radius: 18px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #67c23a, #67c23a);
  border-radius: 18px 18px 0 0;
}

.card:nth-child(2)::before {
  background: linear-gradient(90deg, #e6a23c, #e6a23c);
}

.card:nth-child(3)::before {
  background: linear-gradient(90deg, #409eff, #409eff);
}

.card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
}

.card h3 {
  margin: 0 0 20px 0;
  color: #2c3e50;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.5px;
  position: relative;
  padding-bottom: 12px;
}

.card h3::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 30px;
  height: 3px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 2px;
}

.chart {
  width: 100%;
  height: 220px;
  margin-bottom: 24px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.weights {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.wrow {
  display: grid;
  grid-template-columns: 140px 1fr 80px;
  align-items: center;
  gap: 16px;
}

.barwrap {
  background: rgba(228, 231, 237, 0.5);
  border-radius: 999px;
  height: 12px;
  overflow: hidden;
}

.bar {
  background: linear-gradient(90deg, #409eff, #67c23a);
  height: 12px;
  border-radius: 999px;
  transition: width 0.5s ease;
}

.label {
  font-weight: 600;
  color: #606266;
  font-size: 14px;
}

.val {
  font-weight: 700;
  color: #2c3e50;
  font-size: 14px;
  text-align: right;
}

.table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 8px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.table th,
.table td {
  border: 1px solid rgba(228, 231, 237, 0.8);
  padding: 12px 16px;
  text-align: left;
}

.table th {
  background: rgba(64, 158, 255, 0.1);
  color: #409eff;
  font-weight: 700;
  font-size: 14px;
}

.table td {
  background: rgba(255, 255, 255, 0.92);
  color: #606266;
  font-size: 14px;
}

.table tr:hover td {
  background: rgba(228, 231, 237, 0.3);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .portfolio-page {
    padding: 20px;
  }
  
  .page-title {
    font-size: 26px;
  }
  
  .metrics {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 20px;
  }
  
  .m-item {
    padding: 20px;
  }
  
  .m-item .v {
    font-size: 22px;
  }
  
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 20px;
  }
  
  .card {
    padding: 20px;
  }
  
  .card h3 {
    font-size: 18px;
  }
  
  .wrow {
    grid-template-columns: 120px 1fr 70px;
    gap: 12px;
  }
}

@media (max-width: 768px) {
  .portfolio-page {
    padding: 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .metrics {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 16px;
  }
  
  .m-item {
    padding: 16px;
  }
  
  .m-item .k {
    font-size: 13px;
  }
  
  .m-item .v {
    font-size: 20px;
  }
  
  .grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .card {
    padding: 20px;
  }
  
  .card h3 {
    font-size: 17px;
  }
  
  .chart {
    height: 200px;
  }
  
  .wrow {
    grid-template-columns: 100px 1fr 60px;
    gap: 10px;
  }
  
  .label,
  .val {
    font-size: 13px;
  }
  
  .table th,
  .table td {
    padding: 10px 12px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .portfolio-page {
    padding: 12px;
  }
  
  .page-title {
    font-size: 22px;
  }
  
  .metrics {
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 12px;
  }
  
  .m-item {
    padding: 12px;
  }
  
  .m-item .k {
    font-size: 12px;
  }
  
  .m-item .v {
    font-size: 18px;
  }
  
  .card {
    padding: 16px;
  }
  
  .card h3 {
    font-size: 16px;
  }
  
  .chart {
    height: 180px;
  }
  
  .weights {
    gap: 12px;
  }
  
  .wrow {
    grid-template-columns: 80px 1fr 50px;
    gap: 8px;
  }
  
  .label,
  .val {
    font-size: 12px;
  }
  
  .table {
    font-size: 12px;
  }
  
  .table th,
  .table td {
    padding: 8px 10px;
    font-size: 12px;
  }
}
</style>