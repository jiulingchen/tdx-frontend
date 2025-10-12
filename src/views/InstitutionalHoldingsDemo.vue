<template>
  <div class="institutional-holdings-demo">
    <div class="demo-header">
      <h1>🏢 机构持股汇总组件演示</h1>
      <p>展示更新后的机构持股汇总组件，支持原始数据解析和美观的数据展示</p>
    </div>

    <div class="demo-content">
      <!-- 样例数据展示 -->
      <el-card class="demo-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon><Document /></el-icon>
            <span>样例数据</span>
          </div>
        </template>
        
        <div class="sample-data-section">
          <el-button @click="toggleRawData" type="primary" size="small">
            {{ showRawData ? '隐藏' : '显示' }}原始数据
          </el-button>
          
          <div v-if="showRawData" class="raw-data">
            <el-input
              v-model="sampleData"
              type="textarea"
              :rows="8"
              readonly
              placeholder="样例数据内容"
            />
          </div>
        </div>
      </el-card>

      <!-- 组件展示 -->
      <el-card class="demo-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon><OfficeBuilding /></el-icon>
            <span>机构持股汇总组件</span>
          </div>
        </template>
        
        <div class="component-demo">
          <InstitutionalHoldingsSummary 
            :raw-content="sampleData"
            :loading="false"
            :error="null"
          />
        </div>
      </el-card>

      <!-- 功能说明 -->
      <el-card class="demo-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon><InfoFilled /></el-icon>
            <span>功能说明</span>
          </div>
        </template>
        
        <div class="features-list">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="feature-item">
                <el-icon class="feature-icon"><TrendCharts /></el-icon>
                <div class="feature-content">
                  <h4>数据解析</h4>
                  <p>自动解析表格格式的机构持股汇总数据，支持6个季度的历史数据对比</p>
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="feature-item">
                <el-icon class="feature-icon"><PieChart /></el-icon>
                <div class="feature-content">
                  <h4>趋势分析</h4>
                  <p>智能分析持仓变化趋势，自动判断增持、减持、转为增持等状态</p>
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="feature-item">
                <el-icon class="feature-icon"><Grid /></el-icon>
                <div class="feature-content">
                  <h4>表格视图</h4>
                  <p>完整的季度数据对比表格，支持表格和图表视图切换</p>
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="feature-item">
                <el-icon class="feature-icon"><Monitor /></el-icon>
                <div class="feature-content">
                  <h4>响应式设计</h4>
                  <p>支持桌面端和移动端显示，自适应不同屏幕尺寸</p>
                </div>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-card>

      <!-- 数据字段说明 -->
      <el-card class="demo-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon><List /></el-icon>
            <span>数据字段说明</span>
          </div>
        </template>
        
        <div class="data-fields">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="报告日期">
              6个季度的报告日期，从最新到最旧
            </el-descriptions-item>
            <el-descriptions-item label="机构数量">
              各季度持有该股票的机构数量（家）
            </el-descriptions-item>
            <el-descriptions-item label="累计持有">
              各季度机构累计持股数量（股）
            </el-descriptions-item>
            <el-descriptions-item label="较上期变化">
              各季度较上期的持股变化（股）
            </el-descriptions-item>
            <el-descriptions-item label="累计持仓比例">
              各季度机构累计持仓占流通股比例（%）
            </el-descriptions-item>
            <el-descriptions-item label="基金持股">
              各季度基金持股数量（股）
            </el-descriptions-item>
            <el-descriptions-item label="基金持仓比例">
              各季度基金持仓占流通股比例（%）
            </el-descriptions-item>
            <el-descriptions-item label="持仓趋势">
              根据变化数据自动计算的趋势状态
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { 
  Document, 
  OfficeBuilding, 
  InfoFilled, 
  TrendCharts, 
  PieChart, 
  Grid, 
  Monitor, 
  List 
} from '@element-plus/icons-vue'
import InstitutionalHoldingsSummary from '../components/Market/MainFundsTracking/InstitutionalHoldingsSummary.vue'

// 响应式数据
const showRawData = ref(false)

// 样例数据
const sampleData = ref(`\r\n\r\n【1.机构持股汇总】\r\n┌───────────┬───────┬───────┬───────┬───────┬───────┬───────┐\r\n｜报告日期              ｜    2025-06-30｜    2025-03-31｜    2024-12-31｜    2024-09-30｜    2024-06-30｜    2024-03-31｜\r\n├───────────┼───────┼───────┼───────┼───────┼───────┼───────┤\r\n｜机构数量(家)          ｜           710｜            84｜           625｜            79｜           433｜           107｜\r\n├───────────┼───────┼───────┼───────┼───────┼───────┼───────┤\r\n｜累计持有(股)          ｜    135.1377亿｜    129.3053亿｜    134.0276亿｜    131.9586亿｜    131.0114亿｜    129.3658亿｜\r\n├───────────┼───────┼───────┼───────┼───────┼───────┼───────┤\r\n｜较上期变化(股)        ｜      5.8325亿｜     -4.7223亿｜       2.069亿｜   9472.4534万｜      1.6456亿｜  -9300.4312万｜\r\n├───────────┼───────┼───────┼───────┼───────┼───────┼───────┤\r\n｜累计持仓比例          ｜        69.64%｜        66.63%｜        69.07%｜        68.00%｜        67.51%｜        66.66%｜\r\n├───────────┼───────┼───────┼───────┼───────┼───────┼───────┤\r\n｜基金持股(股)          ｜      9.4778亿｜      5.3554亿｜        9.19亿｜      6.0757亿｜      6.0661亿｜      4.6272亿｜\r\n├───────────┼───────┼───────┼───────┼───────┼───────┼───────┤\r\n｜基金持仓比例          ｜         4.88%｜         2.76%｜         4.74%｜         3.13%｜         3.13%｜         2.38%｜\r\n└───────────┴───────┴───────┴───────┴───────┴───────┴───────┘\r\n注：以上数据取自基金持股和公司十大流通股东，季度数据未包含基金持股明细最近一期数据可能因为基金投资组合或公司定期报告未披  \r\n露完毕，导致汇总数据不够完整。                                                                                            \r\n\r\n`)

// 方法
const toggleRawData = () => {
  showRawData.value = !showRawData.value
}
</script>

<style scoped>
.institutional-holdings-demo {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.demo-header {
  text-align: center;
  margin-bottom: 30px;
}

.demo-header h1 {
  color: #303133;
  margin-bottom: 10px;
}

.demo-header p {
  color: #606266;
  font-size: 16px;
}

.demo-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.demo-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #303133;
}

.sample-data-section {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.raw-data {
  margin-top: 10px;
}

.component-demo {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
}

.features-list {
  padding: 10px 0;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
}

.feature-icon {
  font-size: 24px;
  color: #409eff;
  margin-top: 4px;
}

.feature-content h4 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 16px;
}

.feature-content p {
  margin: 0;
  color: #606266;
  font-size: 14px;
  line-height: 1.5;
}

.data-fields {
  padding: 10px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .institutional-holdings-demo {
    padding: 15px;
  }
  
  .demo-header h1 {
    font-size: 24px;
  }
  
  .feature-item {
    flex-direction: column;
    text-align: center;
  }
  
  .feature-icon {
    margin: 0 auto 8px auto;
  }
}
</style>
