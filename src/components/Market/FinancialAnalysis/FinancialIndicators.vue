<template>
  <div class="financial-indicators-container">
    <div class="indicators-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-content">
          <h3 class="header-title">财务指标</h3>
          <span class="header-subtitle">Financial Indicators</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div v-show="!isCollapsed" class="indicators-content">
      <el-skeleton v-if="loading" :rows="3" animated />
      <div v-else-if="hasIndicators" class="indicators-sections">
        <!-- 主要财务指标 -->
        <div class="indicator-section" v-if="indicators?.mainIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><DataAnalysis /></el-icon>
            <span>主要财务指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.mainIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.mainIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.mainIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.mainIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.mainIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.mainIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.mainIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.mainIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <!-- 偿债能力指标 -->
        <div class="indicator-section" v-if="indicators?.solvencyIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><Money /></el-icon>
            <span>偿债能力指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.solvencyIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.solvencyIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.solvencyIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.solvencyIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.solvencyIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.solvencyIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.solvencyIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.solvencyIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <!-- 运营能力指标 -->
        <div class="indicator-section" v-if="indicators?.operationalIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><Operation /></el-icon>
            <span>运营能力指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.operationalIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.operationalIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.operationalIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.operationalIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.operationalIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.operationalIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.operationalIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.operationalIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <!-- 盈利能力指标 -->
        <div class="indicator-section" v-if="indicators?.profitabilityIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><TrendCharts /></el-icon>
            <span>盈利能力指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.profitabilityIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.profitabilityIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.profitabilityIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.profitabilityIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.profitabilityIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.profitabilityIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.profitabilityIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.profitabilityIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <!-- 发展能力指标 -->
        <div class="indicator-section" v-if="indicators?.growthIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><TrendCharts /></el-icon>
            <span>发展能力指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.growthIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.growthIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.growthIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.growthIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.growthIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.growthIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.growthIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.growthIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <el-icon class="empty-icon"><TrendCharts /></el-icon>
        <p class="empty-text">暂无财务指标数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { TrendCharts, DataAnalysis, Money, Operation, Calendar, Clock, ArrowDown } from '@element-plus/icons-vue'
// 使用动态导入获取 composable，避免直接依赖
let useFinancialIndicators: any = null
let FinancialIndicators: any = null

// 初始化 composable（通过动态导入，避免直接依赖）
onMounted(async () => {
  const [financialIndicatorsModule, financialDataParserModule] = await Promise.all([
    import('@/modules/market/financialIndicators').catch(() => null),
    import('@/modules/market/utils/financialDataParser').catch(() => null)
  ])
  
  if (financialIndicatorsModule?.useFinancialIndicators) {
    useFinancialIndicators = financialIndicatorsModule.useFinancialIndicators
  }
  
  if (financialDataParserModule) {
    FinancialIndicators = financialDataParserModule.FinancialIndicators
  }
})

const props = defineProps<{
  loading?: boolean
  indicators?: FinancialIndicators
}>()

// 使用 composable（使用可选链，避免未初始化时出错）
const financialIndicatorsResult = ref<any>(null)

// 初始化 composable 结果
onMounted(async () => {
  if (useFinancialIndicators) {
    financialIndicatorsResult.value = useFinancialIndicators(props)
  }
})

const {
  hasIndicators,
  getAnnualData,
  getQuarterlyData,
  getAnnualDates,
  getQuarterlyDates,
  formatDateDisplay,
  getDateQuarter,
  getValueClass,
  getChangeClass,
  formatNumber,
  formatChange
} = financialIndicatorsResult.value || {
  hasIndicators: ref(false),
  getAnnualData: () => [],
  getQuarterlyData: () => [],
  getAnnualDates: () => [],
  getQuarterlyDates: () => [],
  formatDateDisplay: () => '',
  getDateQuarter: () => '',
  getValueClass: () => '',
  getChangeClass: () => '',
  formatNumber: () => '',
  formatChange: () => ''
}

// 折叠状态管理
const isCollapsed = ref(true)

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听财务指标数据变化，动态调整折叠状态
watch(() => props.indicators, (newIndicators) => {
  const hasFinancialData = newIndicators && (
    (newIndicators.mainIndicators && newIndicators.mainIndicators.length > 0) ||
    (newIndicators.solvencyIndicators && newIndicators.solvencyIndicators.length > 0) ||
    (newIndicators.operationalIndicators && newIndicators.operationalIndicators.length > 0) ||
    (newIndicators.profitabilityIndicators && newIndicators.profitabilityIndicators.length > 0) ||
    (newIndicators.growthIndicators && newIndicators.growthIndicators.length > 0)
  )
  
  if (hasFinancialData) {
    // 有财务指标数据时，展开组件
    isCollapsed.value = false
  } else {
    // 无财务指标数据时，折叠组件
    isCollapsed.value = true
  }
}, { immediate: true })
</script>

<style scoped>
.financial-indicators-container {
  background: #ffffff;
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 20px;
}

.financial-indicators-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.indicators-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.9);
  background: rgba(250, 252, 255, 0.7);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.indicators-header:hover {
  background: rgba(240, 247, 255, 0.9);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-icon {
  font-size: 24px;
  color: #409eff;
  background: linear-gradient(135deg, rgba(64, 158, 255, 0.15), rgba(54, 217, 255, 0.15));
  border-radius: 12px;
  padding: 12px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.2);
  transition: all 0.3s ease;
}

.header-icon:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
}

.header-title {
  font-size: 22px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #2c3e50, #409eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.3s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.indicators-content {
  padding: 24px;
}

.indicators-sections {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.indicator-section {
  background: #fafbfc;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e4e7ed;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e4e7ed;
}

.title-icon {
  color: #409eff;
  font-size: 18px;
}

.table-group {
  margin-bottom: 24px;
}

.table-group:last-child {
  margin-bottom: 0;
}

.table-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f0f7ff;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.table-icon {
  font-size: 16px;
  color: #409eff;
}

.table-wrapper {
  overflow-x: auto;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  background: white;
}

.financial-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}

.financial-table th {
  background: #f5f7fa;
  color: #606266;
  font-weight: 600;
  font-size: 13px;
  padding: 12px 8px;
  text-align: center;
  border: 1px solid #e4e7ed;
  white-space: nowrap;
}

.financial-table td {
  padding: 12px 8px;
  border: 1px solid #e4e7ed;
  text-align: center;
  vertical-align: middle;
}

.financial-table tbody tr:nth-child(even) {
  background: #fafbfc;
}

.financial-table tbody tr:hover {
  background: #f0f7ff;
}

.fixed-column {
  position: sticky;
  left: 0;
  background: #f8f9ff !important;
  z-index: 10;
  min-width: 160px;
  text-align: left !important;
  font-weight: 600;
}

.indicator-name {
  color: #303133;
  font-size: 13px;
}

.date-column {
  min-width: 120px;
}

.date-header {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.date-main {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.date-quarter {
  font-size: 10px;
  color: #909399;
  background: #e4e7ed;
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 500;
}

.data-cell {
  min-width: 100px;
}

.value-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.value-number {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
}

.value-number.positive {
  color: #67c23a;
}

.value-number.negative {
  color: #f56c6c;
}

.value-number.neutral {
  color: #909399;
}

.value-unit {
  font-size: 10px;
  color: #909399;
  background: #f5f7fa;
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 500;
}

.change-indicator {
  margin-top: 2px;
}

.change-text {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 4px;
  border-radius: 3px;
}

.change-text.change-positive {
  color: #67c23a;
  background: #f0f9ff;
}

.change-text.change-negative {
  color: #f56c6c;
  background: #fef0f0;
}

.change-text.change-neutral {
  color: #909399;
  background: #f5f7fa;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #c0c4cc;
}

.empty-text {
  font-size: 14px;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .indicators-content {
    padding: 20px;
  }
  
  .indicators-sections {
    gap: 24px;
  }
  
  .indicator-section {
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .indicators-header {
    padding: 16px 20px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .indicators-content {
    padding: 16px;
  }
  
  .indicators-sections {
    gap: 20px;
  }
  
  .indicator-section {
    padding: 12px;
  }
  
  .section-title {
    font-size: 14px;
  }
  
  .table-title {
    font-size: 13px;
  }
  
  .financial-table th,
  .financial-table td {
    padding: 8px 4px;
    font-size: 12px;
  }
  
  .fixed-column {
    min-width: 120px;
  }
  
  .date-column {
    min-width: 80px;
  }
  
  .date-main {
    font-size: 11px;
  }
  
  .value-number {
    font-size: 12px;
  }
  
  .value-unit {
    font-size: 9px;
  }
  
  .change-text {
    font-size: 9px;
  }
}

/* 滚动条样式 */
.table-wrapper::-webkit-scrollbar {
  height: 6px;
}

.table-wrapper::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.table-wrapper::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.table-wrapper::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>