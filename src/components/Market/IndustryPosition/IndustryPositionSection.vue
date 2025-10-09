<template>
  <div class="industry-position-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-content">
          <h3 class="header-title">行业地位</h3>
          <span class="header-subtitle">Industry Position</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <!-- 内容区域 -->
    <div v-show="!isCollapsed">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="5" animated />
      </div>

      <!-- 空数据状态 -->
      <div v-else-if="!data" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无行业地位数据"
        />
      </div>

      <!-- 数据展示 -->
      <div v-else class="data-container">
        <!-- 行业信息 -->
        <div class="industry-info" v-if="data.industryInfo">
          <div class="info-item">
            <span class="label">所属行业：</span>
            <span class="value">{{ data.industryInfo.industry }}</span>
          </div>
          <div class="info-item">
            <span class="label">总公司数：</span>
            <span class="value">{{ data.industryInfo.totalCompanies }}家</span>
          </div>
        </div>

        <!-- 公司行情数据 -->
        <div class="data-section" v-if="data.marketData">
          <div class="section-title">
            <h4>公司行情数据</h4>
            <span class="date">截止日期：{{ data.marketData.date }}</span>
          </div>
          <el-table 
            :data="paginatedMarketData" 
            stripe 
            border
            size="small"
            class="data-table full-width-table"
          >
            <el-table-column prop="rank" label="排名" min-width="60" align="center" />
            <el-table-column prop="code" label="代码" min-width="80" align="center" />
            <el-table-column prop="name" label="简称" min-width="100" />
            <el-table-column prop="change5d" label="5日涨跌幅(%)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getChangeClass(row.change5d)">
                  {{ formatPercent(row.change5d) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="change20d" label="20日涨跌幅(%)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getChangeClass(row.change20d)">
                  {{ formatPercent(row.change20d) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="change60d" label="60日涨跌幅(%)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getChangeClass(row.change60d)">
                  {{ formatPercent(row.change60d) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="change120d" label="120日涨跌幅(%)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getChangeClass(row.change120d)">
                  {{ formatPercent(row.change120d) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="peRatio" label="市盈率(TTM)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getPERatioClass(row.peRatio)">
                  {{ formatNumber(row.peRatio) }}
                </span>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页组件 -->
          <div class="pagination-container" v-if="data.marketData.companies.length > marketDataPageSize">
            <el-pagination
              v-model:current-page="marketDataCurrentPage"
              v-model:page-size="marketDataPageSize"
              :page-sizes="[5, 10, 20, 50]"
              :total="data.marketData.companies.length"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleMarketDataSizeChange"
              @current-change="handleMarketDataCurrentChange"
              class="market-data-pagination"
            />
          </div>
        </div>

        <!-- 公司市值数据 -->
        <div class="data-section" v-if="data.marketCapData">
          <div class="section-title">
            <h4>公司市值数据</h4>
            <span class="date">截止日期：{{ data.marketCapData.date }}</span>
          </div>
          <el-table 
            :data="paginatedMarketCapData" 
            stripe 
            border
            size="small"
            class="data-table full-width-table"
          >
            <el-table-column prop="rank" label="排名" min-width="60" align="center" />
            <el-table-column prop="code" label="代码" min-width="80" align="center" />
            <el-table-column prop="name" label="简称" min-width="100" />
            <el-table-column prop="price" label="股价(元)" min-width="100" align="right">
              <template #default="{ row }">
                {{ formatNumber(row.price) }}
              </template>
            </el-table-column>
            <el-table-column prop="circulatingShares" label="流通A股(股)" min-width="120" />
            <el-table-column prop="totalShares" label="总股数(股)" min-width="120" />
            <el-table-column prop="circulatingMarketCap" label="流通市值(元)" min-width="120" />
            <el-table-column prop="totalMarketCap" label="总市值(元)" min-width="120" />
          </el-table>
          
          <!-- 分页组件 -->
          <div class="pagination-container" v-if="data.marketCapData.companies.length > marketCapDataPageSize">
            <el-pagination
              v-model:current-page="marketCapDataCurrentPage"
              v-model:page-size="marketCapDataPageSize"
              :page-sizes="[5, 10, 20, 50]"
              :total="data.marketCapData.companies.length"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleMarketCapDataSizeChange"
              @current-change="handleMarketCapDataCurrentChange"
              class="market-cap-data-pagination"
            />
          </div>
        </div>

        <!-- 公司主要财务数据 -->
        <div class="data-section" v-if="data.financialData">
          <div class="section-title">
            <h4>公司主要财务数据</h4>
            <span class="date">截止日期：{{ data.financialData.date }}</span>
          </div>
          <el-table 
            :data="paginatedFinancialData" 
            stripe 
            border
            size="small"
            class="data-table full-width-table"
          >
            <el-table-column prop="rank" label="排名" min-width="60" align="center" />
            <el-table-column prop="code" label="代码" min-width="80" align="center" />
            <el-table-column prop="name" label="简称" min-width="100" />
            <el-table-column prop="earningsPerShare" label="每股收益(元)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getEarningsClass(row.earningsPerShare)">
                  {{ formatNumber(row.earningsPerShare) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="netAssetsPerShare" label="每股净资产(元)" min-width="120" align="right">
              <template #default="{ row }">
                {{ formatNumber(row.netAssetsPerShare) }}
              </template>
            </el-table-column>
            <el-table-column prop="revenue" label="营业收入(元)" min-width="120" />
            <el-table-column prop="operatingProfit" label="营业利润(元)" min-width="120" />
            <el-table-column prop="netProfit" label="净利润(元)" min-width="120" />
          </el-table>
          
          <!-- 分页组件 -->
          <div class="pagination-container" v-if="data.financialData.companies.length > financialDataPageSize">
            <el-pagination
              v-model:current-page="financialDataCurrentPage"
              v-model:page-size="financialDataPageSize"
              :page-sizes="[5, 10, 20, 50]"
              :total="data.financialData.companies.length"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleFinancialDataSizeChange"
              @current-change="handleFinancialDataCurrentChange"
              class="financial-data-pagination"
            />
          </div>
        </div>

        <!-- 公司成长能力 -->
        <div class="data-section" v-if="data.growthData">
          <div class="section-title">
            <h4>公司成长能力</h4>
            <span class="date">截止日期：{{ data.growthData.date }}</span>
          </div>
          <el-table 
            :data="paginatedGrowthData" 
            stripe 
            border
            size="small"
            class="data-table full-width-table"
          >
            <el-table-column prop="code" label="代码" min-width="80" align="center" />
            <el-table-column prop="name" label="简称" min-width="100" />
            <el-table-column prop="totalShares" label="总股本(股)" min-width="120" />
            <el-table-column prop="circulatingShares" label="实际流通A股" min-width="120" />
            <el-table-column prop="totalAssets" label="总资产(元)" min-width="120" />
            <el-table-column prop="totalAssetsRank" label="总资产排名" min-width="100" align="center" />
            <el-table-column prop="revenue" label="营业收入(元)" min-width="120" />
            <el-table-column prop="revenueRank" label="营业收入排名" min-width="100" align="center" />
            <el-table-column prop="profitGrowthRate" label="净利润增长率" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getGrowthClass(row.profitGrowthRate)">
                  {{ formatPercent(row.profitGrowthRate) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="profitGrowthRank" label="净利润增长率排名" min-width="120" align="center" />
          </el-table>

          <!-- 分页组件 -->
          <div class="pagination-container" v-if="data.growthData.companies.length > growthDataPageSize">
            <el-pagination
              v-model:current-page="growthDataCurrentPage"
              v-model:page-size="growthDataPageSize"
              :page-sizes="[5, 10, 20, 50]"
              :total="data.growthData.companies.length"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleGrowthDataSizeChange"
              @current-change="handleGrowthDataCurrentChange"
              class="growth-data-pagination"
            />
          </div>
        </div>

        <!-- 公司收益能力 -->
        <div class="data-section" v-if="data.profitabilityData">
          <div class="section-title">
            <h4>公司收益能力</h4>
            <span class="date">截止日期：{{ data.profitabilityData.date }}</span>
          </div>
          <el-table 
            :data="paginatedProfitabilityData" 
            stripe 
            border
            size="small"
            class="data-table full-width-table"
          >
            <el-table-column prop="code" label="代码" min-width="80" align="center" />
            <el-table-column prop="name" label="简称" min-width="100" />
            <el-table-column prop="grossMargin" label="销售毛利率(%)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getMarginClass(row.grossMargin)">
                  {{ formatPercent(row.grossMargin) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="grossMarginRank" label="毛利率排名" min-width="100" align="center" />
            <el-table-column prop="netMargin" label="销售净利率(%)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getMarginClass(row.netMargin)">
                  {{ formatPercent(row.netMargin) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="netMarginRank" label="净利率排名" min-width="100" align="center" />
            <el-table-column prop="roe" label="净资产收益率(%)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getROEClass(row.roe)">
                  {{ formatPercent(row.roe) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="roeRank" label="ROE排名" min-width="100" align="center" />
            <el-table-column prop="earningsPerShare" label="每股收益(元)" min-width="120" align="right">
              <template #default="{ row }">
                <span :class="getEarningsClass(row.earningsPerShare)">
                  {{ formatNumber(row.earningsPerShare) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="earningsPerShareRank" label="每股收益排名" min-width="120" align="center" />
          </el-table>

          <!-- 分页组件 -->
          <div class="pagination-container" v-if="data.profitabilityData.companies.length > profitabilityDataPageSize">
            <el-pagination
              v-model:current-page="profitabilityDataCurrentPage"
              v-model:page-size="profitabilityDataPageSize"
              :page-sizes="[5, 10, 20, 50]"
              :total="data.profitabilityData.companies.length"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleProfitabilityDataSizeChange"
              @current-change="handleProfitabilityDataCurrentChange"
              class="profitability-data-pagination"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ArrowDown, TrendCharts } from '@element-plus/icons-vue'
import type { IndustryPositionData } from '@/modules/market/types/industryPositionTypes'

// Props
interface Props {
  data?: IndustryPositionData | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  data: null,
  loading: false
})


// 响应式数据
const isCollapsed = ref(false)

// 监听数据变化，在暂无数据时默认折叠
watch(() => props.data, (newData) => {
  if (!newData) {
    isCollapsed.value = true
  } else {
    // 检查是否有实际数据
    const hasData = newData.marketData?.companies?.length > 0 ||
                   newData.marketCapData?.companies?.length > 0 ||
                   newData.financialData?.companies?.length > 0 ||
                   newData.growthData?.companies?.length > 0 ||
                   newData.profitabilityData?.companies?.length > 0
    
    if (hasData) {
      isCollapsed.value = false
    } else {
      isCollapsed.value = true
    }
  }
}, { immediate: true })





// 分页状态
const marketDataCurrentPage = ref(1)
const marketDataPageSize = ref(10)
const marketCapDataCurrentPage = ref(1)
const marketCapDataPageSize = ref(10)
const financialDataCurrentPage = ref(1)
const financialDataPageSize = ref(10)
const growthDataCurrentPage = ref(1)
const growthDataPageSize = ref(10)
const profitabilityDataCurrentPage = ref(1)
const profitabilityDataPageSize = ref(10)

// 计算属性
const paginatedMarketData = computed(() => {
  if (!props.data?.marketData?.companies) return []
  
  const start = (marketDataCurrentPage.value - 1) * marketDataPageSize.value
  const end = start + marketDataPageSize.value
  return props.data.marketData.companies.slice(start, end)
})

const paginatedMarketCapData = computed(() => {
  if (!props.data?.marketCapData?.companies) return []
  
  const start = (marketCapDataCurrentPage.value - 1) * marketCapDataPageSize.value
  const end = start + marketCapDataPageSize.value
  return props.data.marketCapData.companies.slice(start, end)
})

const paginatedFinancialData = computed(() => {
  if (!props.data?.financialData?.companies) return []
  
  const start = (financialDataCurrentPage.value - 1) * financialDataPageSize.value
  const end = start + financialDataPageSize.value
  return props.data.financialData.companies.slice(start, end)
})

const paginatedGrowthData = computed(() => {
  if (!props.data?.growthData?.companies) return []
  
  const start = (growthDataCurrentPage.value - 1) * growthDataPageSize.value
  const end = start + growthDataPageSize.value
  return props.data.growthData.companies.slice(start, end)
})

const paginatedProfitabilityData = computed(() => {
  if (!props.data?.profitabilityData?.companies) return []
  
  const start = (profitabilityDataCurrentPage.value - 1) * profitabilityDataPageSize.value
  const end = start + profitabilityDataPageSize.value
  return props.data.profitabilityData.companies.slice(start, end)
})

// 方法
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 分页处理方法
const handleMarketDataSizeChange = (val: number) => {
  marketDataPageSize.value = val
  marketDataCurrentPage.value = 1 // 重置到第一页
}

const handleMarketDataCurrentChange = (val: number) => {
  marketDataCurrentPage.value = val
}

const handleMarketCapDataSizeChange = (val: number) => {
  marketCapDataPageSize.value = val
  marketCapDataCurrentPage.value = 1 // 重置到第一页
}

const handleMarketCapDataCurrentChange = (val: number) => {
  marketCapDataCurrentPage.value = val
}

const handleFinancialDataSizeChange = (val: number) => {
  financialDataPageSize.value = val
  financialDataCurrentPage.value = 1 // 重置到第一页
}

const handleFinancialDataCurrentChange = (val: number) => {
  financialDataCurrentPage.value = val
}

const handleGrowthDataSizeChange = (val: number) => {
  growthDataPageSize.value = val
  growthDataCurrentPage.value = 1 // 重置到第一页
}

const handleGrowthDataCurrentChange = (val: number) => {
  growthDataCurrentPage.value = val
}

const handleProfitabilityDataSizeChange = (val: number) => {
  profitabilityDataPageSize.value = val
  profitabilityDataCurrentPage.value = 1 // 重置到第一页
}

const handleProfitabilityDataCurrentChange = (val: number) => {
  profitabilityDataCurrentPage.value = val
}

// 格式化方法
const formatPercent = (value: number): string => {
  if (isNaN(value)) return '-'
  return value.toFixed(2) + '%'
}

const formatNumber = (value: number): string => {
  if (isNaN(value)) return '-'
  return value.toFixed(2)
}

// 样式类方法
const getChangeClass = (value: number): string => {
  if (value > 0) return 'positive'
  if (value < 0) return 'negative'
  return 'neutral'
}

const getPERatioClass = (value: number): string => {
  if (value < 0) return 'negative'
  if (value > 50) return 'warning'
  return 'normal'
}

const getEarningsClass = (value: number): string => {
  if (value < 0) return 'negative'
  if (value > 0) return 'positive'
  return 'neutral'
}

const getGrowthClass = (value: number): string => {
  if (value > 0) return 'positive'
  if (value < 0) return 'negative'
  return 'neutral'
}

const getMarginClass = (value: number): string => {
  if (value > 20) return 'excellent'
  if (value > 10) return 'good'
  if (value > 0) return 'normal'
  return 'negative'
}

const getROEClass = (value: number): string => {
  if (value > 15) return 'excellent'
  if (value > 10) return 'good'
  if (value > 0) return 'normal'
  return 'negative'
}
</script>

<style scoped>
.industry-position-section {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 16px;
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #3b82f6;
  background: #dbeafe;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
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

.loading-container,
.empty-container {
  padding: 40px 20px;
  text-align: center;
}

.data-container {
  padding: 20px;
}

.industry-info {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label {
  font-weight: 500;
  color: #666;
}

.value {
  font-weight: 600;
  color: #333;
}

.data-section {
  margin-bottom: 32px;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e4e7ed;
}

.section-title h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.date {
  font-size: 12px;
  color: #999;
}

.data-table {
  width: 100%;
}

.full-width-table {
  width: 100%;
  table-layout: auto;
}

.full-width-table .el-table__body-wrapper {
  overflow-x: auto;
}

/* 分页样式 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 16px;
  padding: 12px 0;
  border-top: 1px solid #f0f0f0;
}

.market-data-pagination {
  --el-pagination-font-size: 14px;
}

.market-data-pagination .el-pagination__total {
  color: #606266;
  font-weight: 500;
}

.market-data-pagination .el-pagination__sizes {
  margin-right: 16px;
}

.market-data-pagination .el-pagination__jump {
  margin-left: 16px;
}

.market-cap-data-pagination {
  --el-pagination-font-size: 14px;
}

.market-cap-data-pagination .el-pagination__total {
  color: #606266;
  font-weight: 500;
}

.market-cap-data-pagination .el-pagination__sizes {
  margin-right: 16px;
}

.market-cap-data-pagination .el-pagination__jump {
  margin-left: 16px;
}

.financial-data-pagination {
  --el-pagination-font-size: 14px;
}

.financial-data-pagination .el-pagination__total {
  color: #606266;
  font-weight: 500;
}

.financial-data-pagination .el-pagination__sizes {
  margin-right: 16px;
}

.financial-data-pagination .el-pagination__jump {
  margin-left: 16px;
}

.growth-data-pagination {
  --el-pagination-font-size: 14px;
}

.growth-data-pagination .el-pagination__total {
  color: #606266;
  font-weight: 500;
}

.growth-data-pagination .el-pagination__sizes {
  margin-right: 16px;
}

.growth-data-pagination .el-pagination__jump {
  margin-left: 16px;
}

.profitability-data-pagination {
  --el-pagination-font-size: 14px;
}

.profitability-data-pagination .el-pagination__total {
  color: #606266;
  font-weight: 500;
}

.profitability-data-pagination .el-pagination__sizes {
  margin-right: 16px;
}

.profitability-data-pagination .el-pagination__jump {
  margin-left: 16px;
}

/* 数值样式 */
.positive {
  color: #f56c6c;
  font-weight: 500;
}

.negative {
  color: #67c23a;
  font-weight: 500;
}

.neutral {
  color: #909399;
}

.excellent {
  color: #e6a23c;
  font-weight: 600;
}

.good {
  color: #409eff;
  font-weight: 500;
}

.normal {
  color: #606266;
}

.warning {
  color: #f56c6c;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .data-container {
    padding: 16px;
  }
  
  .industry-info {
    flex-direction: column;
    gap: 16px;
  }
  
  .section-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .data-table {
    font-size: 12px;
  }
}
</style>
