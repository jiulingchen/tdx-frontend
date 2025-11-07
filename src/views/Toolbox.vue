<template>
  <div class="market-page toolbox-page">
    <PageHeader
      title="工具箱服务"
      subtitle="数据监控与金融计算工具集合"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 工具箱功能区域 -->
      <div class="toolbox-content">
        <!-- 错误提示 -->
        <el-alert
          v-if="toolboxError"
          :title="toolboxError"
          type="error"
          show-icon
          closable
          @close="toolboxError = null"
          style="margin-bottom: 20px;"
        />
        <!-- 工具服务错误提示 -->
        <el-alert
          v-if="toolServiceError"
          :title="toolServiceError"
          type="error"
          show-icon
          closable
          @close="toolServiceError = null"
          style="margin-bottom: 20px;"
        />
        <!-- 标签页 -->
        <el-tabs v-model="activeTab" class="toolbox-tabs" @tab-change="handleTabChange">
          <!-- 数据监控标签 -->
          <el-tab-pane label="数据监控" name="dashboard">
            <div class="toolbar">
              <el-button type="primary" :loading="toolboxRefreshing" @click="refreshToolbox">
                <el-icon><Refresh /></el-icon>
                刷新数据
              </el-button>
            </div>

            <div class="overview">
              <div class="card">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><DataAnalysis /></el-icon>
                    <div class="header-text">
                      <span class="header-title">数据完整性概览</span>
                      <span class="header-subtitle">系统数据质量指标</span>
                    </div>
                  </div>
                </div>
                <div class="metrics">
                  <div v-for="m in integrity" :key="m.key" class="metric">
                    <div class="label">{{ m.key }}</div>
                    <div class="value">{{ m.value.toLocaleString() }}</div>
                  </div>
                </div>
                <div class="rates">
                  <div class="rate-item">
                    <span class="label">数据缺失率:</span>
                    <span class="value">{{ missingRate.toFixed(2) }}%</span>
                  </div>
                  <div class="rate-item">
                    <span class="label">数据重复率:</span>
                    <span class="value">{{ duplicateRate.toFixed(2) }}%</span>
                  </div>
                </div>
              </div>

              <div class="card">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><Warning /></el-icon>
                    <div class="header-text">
                      <span class="header-title">日志统计</span>
                      <span class="header-subtitle">系统日志级别分布</span>
                    </div>
                  </div>
                </div>
                <div class="log-stats">
                  <div class="log-item">
                    <el-tag type="success">INFO: {{ logStats.INFO }}</el-tag>
                  </div>
                  <div class="log-item">
                    <el-tag type="warning">WARN: {{ logStats.WARN }}</el-tag>
                  </div>
                  <div class="log-item">
                    <el-tag type="danger">ERROR: {{ logStats.ERROR }}</el-tag>
                  </div>
                </div>
              </div>
            </div>

            <div class="charts">
              <div class="chart-section">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><TrendCharts /></el-icon>
                    <div class="header-text">
                      <span class="header-title">数据质量趋势</span>
                      <span class="header-subtitle">数据完整性变化趋势</span>
                    </div>
                  </div>
                </div>
                <div ref="qualityChart" class="chart-container"></div>
              </div>

              <div class="chart-section">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><Histogram /></el-icon>
                    <div class="header-text">
                      <span class="header-title">错误趋势</span>
                      <span class="header-subtitle">系统错误日志趋势</span>
                    </div>
                  </div>
                </div>
                <div ref="trendChart" class="chart-container"></div>
              </div>

              <div class="chart-section">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><PieChart /></el-icon>
                    <div class="header-text">
                      <span class="header-title">错误来源分布</span>
                      <span class="header-subtitle">错误日志来源统计</span>
                    </div>
                  </div>
                </div>
                <div ref="sourceChart" class="chart-container"></div>
              </div>
            </div>

            <div class="tables card">
              <div class="card-header">
                <div class="header-left">
                  <el-icon class="header-icon"><Document /></el-icon>
                  <div class="header-text">
                    <span class="header-title">最近日志</span>
                    <span class="header-subtitle">系统最新日志记录</span>
                  </div>
                </div>
              </div>
              <el-table :data="logs" style="width: 100%" size="small" max-height="300">
                <el-table-column prop="time" label="时间" width="180"></el-table-column>
                <el-table-column prop="level" label="级别" width="80">
                  <template #default="scope">
                    <el-tag :type="scope.row.level === 'ERROR' ? 'danger' : scope.row.level === 'WARN' ? 'warning' : 'success'">
                      {{ scope.row.level }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="message" label="消息"></el-table-column>
                <el-table-column prop="source" label="来源" width="120"></el-table-column>
              </el-table>
            </div>
          </el-tab-pane>

          <!-- 金融工具标签 -->
          <el-tab-pane label="金融工具" name="tools">
            <div class="tool-sections">
              <!-- 复利计算器 -->
              <div class="tool-card">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><Coin /></el-icon>
                    <div class="header-text">
                      <span class="header-title">复利计算器</span>
                      <span class="header-subtitle">计算复利投资收益</span>
                    </div>
                  </div>
                </div>
                <div class="tool-content">
                  <div class="input-group">
                    <label>本金:</label>
                    <el-input-number v-model="state.compoundInterest.principal" :step="1000" />
                  </div>
                  <div class="input-group">
                    <label>年利率 (%):</label>
                    <el-input-number v-model="state.compoundInterest.rate" :step="0.01" :min="0" :max="1" />
                  </div>
                  <div class="input-group">
                    <label>投资年限:</label>
                    <el-input-number v-model="state.compoundInterest.time" :step="1" :min="1" />
                  </div>
                  <div class="input-group">
                    <label>复利频率:</label>
                    <el-select v-model="state.compoundInterest.compoundFrequency">
                      <el-option :value="1" label="年复利" />
                      <el-option :value="2" label="半年复利" />
                      <el-option :value="4" label="季度复利" />
                      <el-option :value="12" label="月复利" />
                    </el-select>
                  </div>
                  <div class="result" v-if="state.compoundInterest.result">
                    <p>未来价值: ¥{{ state.compoundInterest.result.futureValue.toLocaleString() }}</p>
                    <p>利息收益: ¥{{ state.compoundInterest.result.interestEarned.toLocaleString() }}</p>
                  </div>
                  <div class="actions">
                    <el-button type="primary" @click="calculateCompoundInterest">计算</el-button>
                  </div>
                </div>
              </div>
              
              <!-- ROI计算器 -->
              <div class="tool-card">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><TrendCharts /></el-icon>
                    <div class="header-text">
                      <span class="header-title">投资回报率 (ROI) 计算器</span>
                      <span class="header-subtitle">计算投资回报率</span>
                    </div>
                  </div>
                </div>
                <div class="tool-content">
                  <div class="input-group">
                    <label>初始投资:</label>
                    <el-input-number v-model="state.roi.initialInvestment" :step="1000" />
                  </div>
                  <div class="input-group">
                    <label>最终价值:</label>
                    <el-input-number v-model="state.roi.finalValue" :step="1000" />
                  </div>
                  <div class="result" v-if="state.roi.result !== null">
                    <p>投资回报率: {{ state.roi.result }}%</p>
                  </div>
                  <div class="actions">
                    <el-button type="primary" @click="calculateRoi">计算</el-button>
                  </div>
                </div>
              </div>
              
              <!-- 年化收益率计算器 -->
              <div class="tool-card">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><DataLine /></el-icon>
                    <div class="header-text">
                      <span class="header-title">年化收益率计算器</span>
                      <span class="header-subtitle">计算年化投资收益</span>
                    </div>
                  </div>
                </div>
                <div class="tool-content">
                  <div class="input-group">
                    <label>初始投资:</label>
                    <el-input-number v-model="state.annualizedReturn.initialInvestment" :step="1000" />
                  </div>
                  <div class="input-group">
                    <label>最终价值:</label>
                    <el-input-number v-model="state.annualizedReturn.finalValue" :step="1000" />
                  </div>
                  <div class="input-group">
                    <label>投资年限:</label>
                    <el-input-number v-model="state.annualizedReturn.years" :step="1" :min="1" />
                  </div>
                  <div class="result" v-if="state.annualizedReturn.result !== null">
                    <p>年化收益率: {{ state.annualizedReturn.result }}%</p>
                  </div>
                  <div class="actions">
                    <el-button type="primary" @click="calculateAnnualizedReturn">计算</el-button>
                  </div>
                </div>
              </div>
              
              <!-- 风险价值计算器 -->
              <div class="tool-card">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><Warning /></el-icon>
                    <div class="header-text">
                      <span class="header-title">风险价值 (VaR) 计算器</span>
                      <span class="header-subtitle">计算投资风险价值</span>
                    </div>
                  </div>
                </div>
                <div class="tool-content">
                  <div class="input-group">
                    <label>投资组合价值:</label>
                    <el-input-number v-model="state.valueAtRisk.portfolioValue" :step="1000" />
                  </div>
                  <div class="input-group">
                    <label>置信水平 (%):</label>
                    <el-input-number v-model="state.valueAtRisk.confidenceLevel" :step="1" :min="90" :max="99" />
                  </div>
                  <div class="input-group">
                    <label>波动率:</label>
                    <el-input-number v-model="state.valueAtRisk.volatility" :step="0.01" :min="0" :max="1" />
                  </div>
                  <div class="input-group">
                    <label>时间范围 (天):</label>
                    <el-input-number v-model="state.valueAtRisk.timeHorizon" :step="1" :min="1" />
                  </div>
                  <div class="result" v-if="state.valueAtRisk.result !== null">
                    <p>风险价值: ¥{{ state.valueAtRisk.result.toLocaleString() }}</p>
                  </div>
                  <div class="actions">
                    <el-button type="primary" @click="calculateValueAtRisk">计算</el-button>
                  </div>
                </div>
              </div>
              
              <!-- 夏普比率计算器 -->
              <div class="tool-card">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><ScaleToOriginal /></el-icon>
                    <div class="header-text">
                      <span class="header-title">夏普比率计算器</span>
                      <span class="header-subtitle">计算风险调整后收益</span>
                    </div>
                  </div>
                </div>
                <div class="tool-content">
                  <div class="input-group">
                    <label>投资组合收益率 (%):</label>
                    <el-input-number v-model="state.sharpeRatio.portfolioReturn" :step="0.01" />
                  </div>
                  <div class="input-group">
                    <label>无风险利率 (%):</label>
                    <el-input-number v-model="state.sharpeRatio.riskFreeRate" :step="0.01" />
                  </div>
                  <div class="input-group">
                    <label>投资组合波动率:</label>
                    <el-input-number v-model="state.sharpeRatio.portfolioVolatility" :step="0.01" :min="0" />
                  </div>
                  <div class="result" v-if="state.sharpeRatio.result !== null">
                    <p>夏普比率: {{ state.sharpeRatio.result }}</p>
                  </div>
                  <div class="actions">
                    <el-button type="primary" @click="calculateSharpeRatio">计算</el-button>
                  </div>
                </div>
              </div>
              
              <!-- 最大回撤计算器 -->
              <div class="tool-card">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="header-icon"><Bottom /></el-icon>
                    <div class="header-text">
                      <span class="header-title">最大回撤计算器</span>
                      <span class="header-subtitle">计算投资最大回撤</span>
                    </div>
                  </div>
                </div>
                <div class="tool-content">
                  <div class="input-group">
                    <label>资产价值序列 (逗号分隔):</label>
                    <el-input id="maxDrawdownValues" placeholder="例如: 100, 120, 110, 130, 125" />
                  </div>
                  <div class="result" v-if="state.maxDrawdown.result">
                    <p>最大回撤: {{ state.maxDrawdown.result.maxDrawdown }}%</p>
                    <p>峰值索引: {{ state.maxDrawdown.result.peakIndex }}</p>
                    <p>谷值索引: {{ state.maxDrawdown.result.troughIndex }}</p>
                  </div>
                  <div class="actions">
                    <el-button type="primary" @click="handleMaxDrawdownCalculation">计算</el-button>
                    <el-button @click="resetCalculations">重置</el-button>
                  </div>
                </div>
              </div>
            </div>
          </el-tab-pane>

          <!-- 搜索工具标签 -->
          <el-tab-pane label="搜索工具" name="search">
            <div class="search-section card">
              <div class="card-header">
                <div class="header-left">
                  <el-icon class="header-icon"><Search /></el-icon>
                  <div class="header-text">
                    <span class="header-title">证券代码搜索</span>
                    <span class="header-subtitle">搜索证券代码和名称</span>
                  </div>
                </div>
              </div>
              <div class="search-box">
                <el-input 
                  v-model="searchKeyword" 
                  placeholder="输入关键词搜索证券代码" 
                  style="width: 300px; margin-right: 10px;"
                  @keyup.enter="handleSearch"
                />
                <el-button 
                  type="primary" 
                  :loading="isSearching" 
                  @click="handleSearch"
                >
                  <el-icon><Search /></el-icon>
                  搜索
                </el-button>
              </div>
              <div v-if="searchResults.length > 0" class="search-results">
                <el-table :data="searchResults" style="width: 100%" size="small">
                  <el-table-column prop="symbol" label="代码" width="100"></el-table-column>
                  <el-table-column prop="name" label="名称" width="150"></el-table-column>
                  <el-table-column prop="market" label="市场" width="80"></el-table-column>
                  <el-table-column prop="type" label="类型"></el-table-column>
                </el-table>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 回到顶部按钮 -->
      <transition name="fade">
        <div v-show="showBackTop" class="back-top" @click="scrollToTop">
          <el-icon class="back-top-icon"><CaretTop /></el-icon>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { 
  Refresh, 
  DataAnalysis, 
  Warning, 
  TrendCharts, 
  Histogram, 
  PieChart, 
  Document, 
  Coin, 
  DataLine, 
  ScaleToOriginal, 
  Bottom, 
  Search, 
  CaretTop 
} from '@element-plus/icons-vue'
import { ElAlert } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import '@/assets/styles/components/Common/ToolboxDataService.css'

// 使用动态导入获取 composables，避免直接依赖
const useToolboxResult = ref<any>(null)
const useToolServiceResult = ref<any>(null)

// 初始化 composables（通过动态导入，避免直接依赖）
onMounted(async () => {
  const [toolboxModule, toolServiceModule] = await Promise.all([
    import('@/modules/toolbox/composables/toolboxComposable').catch(() => null),
    import('@/modules/toolbox/composables/toolServiceComposable').catch(() => null)
  ])
  
  if (toolboxModule?.useToolbox) {
    useToolboxResult.value = toolboxModule.useToolbox()
  }
  
  if (toolServiceModule?.useToolService) {
    useToolServiceResult.value = toolServiceModule.useToolService()
  }
})

// 工具箱数据监控相关（使用可选链，避免未初始化时出错）
const {
  integrity,
  missingRate,
  duplicateRate,
  logStats,
  logs,
  refreshing: toolboxRefreshing,
  error: toolboxError,
  qualityChart,
  trendChart,
  sourceChart,
  refresh: refreshToolbox
} = useToolboxResult.value || {
  integrity: ref(0),
  missingRate: ref(0),
  duplicateRate: ref(0),
  logStats: ref({}),
  logs: ref([]),
  refreshing: ref(false),
  error: ref(null),
  qualityChart: ref(null),
  trendChart: ref(null),
  sourceChart: ref(null),
  refresh: async () => {}
}

// 工具服务计算相关（使用可选链，避免未初始化时出错）
const {
  state,
  error: toolServiceError,
  calculateCompoundInterest,
  calculateRoi,
  calculateAnnualizedReturn,
  calculateValueAtRisk,
  calculateSharpeRatio,
  calculateMaxDrawdown,
  resetCalculations
} = useToolServiceResult.value || {
  state: ref({}),
  error: ref(null),
  calculateCompoundInterest: () => {},
  calculateRoi: () => {},
  calculateAnnualizedReturn: () => {},
  calculateValueAtRisk: () => {},
  calculateSharpeRatio: () => {},
  calculateMaxDrawdown: () => {},
  resetCalculations: () => {}
}

// 搜索相关
const searchKeyword = ref('')
const isSearching = ref(false)
const searchResults = ref<any[]>([])

// 当前激活的标签页
const activeTab = ref('dashboard')

// 回到顶部相关
const showBackTop = ref(false)

// 页面加载时初始化计算
onMounted(() => {
  refreshToolbox()
  initializeCalculations()
  window.addEventListener('scroll', handleScroll)
})

// 组件卸载时移除事件监听
onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})

// 监听标签页切换，当切换到数据监控时刷新数据
const handleTabChange = (tabName: string) => {
  if (tabName === 'dashboard') {
    refreshToolbox()
  }
}

// 初始化计算
const initializeCalculations = () => {
  calculateCompoundInterest()
  calculateRoi()
  calculateAnnualizedReturn()
  calculateValueAtRisk()
  calculateSharpeRatio()
}

// 处理最大回撤计算
const handleMaxDrawdownCalculation = () => {
  // 将输入的字符串转换为数字数组
  const valuesInput = (document.getElementById('maxDrawdownValues') as HTMLInputElement)?.value || ''
  const values = valuesInput.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v))
  state.maxDrawdown.values = values
  calculateMaxDrawdown()
}

// 搜索符号
const handleSearch = async () => {
  if (!searchKeyword.value.trim()) return
  isSearching.value = true
  // 这里应该调用实际的搜索API
  // 暂时模拟搜索结果
  setTimeout(() => {
    searchResults.value = [
      { symbol: '000001', name: '平安银行', market: 'SZ', type: '股票' },
      { symbol: '600036', name: '招商银行', market: 'SH', type: '股票' },
      { symbol: '123456', name: '可转债A', market: 'SZ', type: '可转债' },
      { symbol: '510300', name: '沪深300ETF', market: 'SH', type: 'ETF' }
    ]
    isSearching.value = false
  }, 500)
}

// 处理滚动事件
const handleScroll = () => {
  showBackTop.value = window.scrollY > 300
}

// 滚动到顶部
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 返回上一页
const goBack = () => {
  window.history.back()
}
</script>