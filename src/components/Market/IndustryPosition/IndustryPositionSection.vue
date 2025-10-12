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
          <div class="pagination-container" v-if="data.marketData.companies.length > paginationStates.marketData.pageSize">
            <el-pagination
              v-model:current-page="paginationStates.marketData.currentPage"
              v-model:page-size="paginationStates.marketData.pageSize"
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
          <div class="pagination-container" v-if="data.marketCapData.companies.length > paginationStates.marketCapData.pageSize">
            <el-pagination
              v-model:current-page="paginationStates.marketCapData.currentPage"
              v-model:page-size="paginationStates.marketCapData.pageSize"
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
          <div class="pagination-container" v-if="data.financialData.companies.length > paginationStates.financialData.pageSize">
            <el-pagination
              v-model:current-page="paginationStates.financialData.currentPage"
              v-model:page-size="paginationStates.financialData.pageSize"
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
          <div class="pagination-container" v-if="data.growthData.companies.length > paginationStates.growthData.pageSize">
            <el-pagination
              v-model:current-page="paginationStates.growthData.currentPage"
              v-model:page-size="paginationStates.growthData.pageSize"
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
          <div class="pagination-container" v-if="data.profitabilityData.companies.length > paginationStates.profitabilityData.pageSize">
            <el-pagination
              v-model:current-page="paginationStates.profitabilityData.currentPage"
              v-model:page-size="paginationStates.profitabilityData.pageSize"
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
import { ref, computed, watch, shallowRef, watchEffect, nextTick } from 'vue'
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

// 监听数据变化，在暂无数据时默认折叠 - 使用watchEffect优化
watchEffect(async () => {
  await nextTick()
  
  if (!props.data) {
    isCollapsed.value = true
    return
  }
  
  // 检查是否有实际数据
  const hasData = props.data.marketData?.companies?.length > 0 ||
                 props.data.marketCapData?.companies?.length > 0 ||
                 props.data.financialData?.companies?.length > 0 ||
                 props.data.growthData?.companies?.length > 0 ||
                 props.data.profitabilityData?.companies?.length > 0
  
  if (hasData) {
    isCollapsed.value = false
  } else {
    isCollapsed.value = true
  }
})





// 分页状态 - 使用shallowRef优化性能
const paginationStates = shallowRef({
  marketData: { currentPage: 1, pageSize: 10 },
  marketCapData: { currentPage: 1, pageSize: 10 },
  financialData: { currentPage: 1, pageSize: 10 },
  growthData: { currentPage: 1, pageSize: 10 },
  profitabilityData: { currentPage: 1, pageSize: 10 }
})

// 计算属性
const paginatedMarketData = computed(() => {
  if (!props.data?.marketData?.companies) return []
  
  const { currentPage, pageSize } = paginationStates.value.marketData
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize
  return props.data.marketData.companies.slice(start, end)
})

const paginatedMarketCapData = computed(() => {
  if (!props.data?.marketCapData?.companies) return []
  
  const { currentPage, pageSize } = paginationStates.value.marketCapData
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize
  return props.data.marketCapData.companies.slice(start, end)
})

const paginatedFinancialData = computed(() => {
  if (!props.data?.financialData?.companies) return []
  
  const { currentPage, pageSize } = paginationStates.value.financialData
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize
  return props.data.financialData.companies.slice(start, end)
})

const paginatedGrowthData = computed(() => {
  if (!props.data?.growthData?.companies) return []
  
  const { currentPage, pageSize } = paginationStates.value.growthData
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize
  return props.data.growthData.companies.slice(start, end)
})

const paginatedProfitabilityData = computed(() => {
  if (!props.data?.profitabilityData?.companies) return []
  
  const { currentPage, pageSize } = paginationStates.value.profitabilityData
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize
  return props.data.profitabilityData.companies.slice(start, end)
})

// 方法
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 优化的分页处理方法 - 批量更新状态
const updatePaginationState = (type: keyof typeof paginationStates.value, updates: Partial<{currentPage: number, pageSize: number}>) => {
  paginationStates.value[type] = { ...paginationStates.value[type], ...updates }
}

const handleMarketDataSizeChange = (val: number) => {
  updatePaginationState('marketData', { pageSize: val, currentPage: 1 })
}

const handleMarketDataCurrentChange = (val: number) => {
  updatePaginationState('marketData', { currentPage: val })
}

const handleMarketCapDataSizeChange = (val: number) => {
  updatePaginationState('marketCapData', { pageSize: val, currentPage: 1 })
}

const handleMarketCapDataCurrentChange = (val: number) => {
  updatePaginationState('marketCapData', { currentPage: val })
}

const handleFinancialDataSizeChange = (val: number) => {
  updatePaginationState('financialData', { pageSize: val, currentPage: 1 })
}

const handleFinancialDataCurrentChange = (val: number) => {
  updatePaginationState('financialData', { currentPage: val })
}

const handleGrowthDataSizeChange = (val: number) => {
  updatePaginationState('growthData', { pageSize: val, currentPage: 1 })
}

const handleGrowthDataCurrentChange = (val: number) => {
  updatePaginationState('growthData', { currentPage: val })
}

const handleProfitabilityDataSizeChange = (val: number) => {
  updatePaginationState('profitabilityData', { pageSize: val, currentPage: 1 })
}

const handleProfitabilityDataCurrentChange = (val: number) => {
  updatePaginationState('profitabilityData', { currentPage: val })
}

// 格式化方法 - 使用缓存优化
const formatCache = shallowRef<Record<string, string>>({})

const formatPercent = (value: number): string => {
  if (isNaN(value)) return '-'
  const key = `percent-${value}`
  if (formatCache.value[key]) return formatCache.value[key]
  const result = value.toFixed(2) + '%'
  formatCache.value[key] = result
  return result
}

const formatNumber = (value: number): string => {
  if (isNaN(value)) return '-'
  const key = `number-${value}`
  if (formatCache.value[key]) return formatCache.value[key]
  const result = value.toFixed(2)
  formatCache.value[key] = result
  return result
}

// 样式类方法 - 使用缓存优化
const classCache = shallowRef<Record<string, string>>({})

const getChangeClass = (value: number): string => {
  const key = `change-${value}`
  if (classCache.value[key]) return classCache.value[key]
  let result = 'neutral'
  if (value > 0) result = 'positive'
  else if (value < 0) result = 'negative'
  classCache.value[key] = result
  return result
}

const getPERatioClass = (value: number): string => {
  const key = `pe-${value}`
  if (classCache.value[key]) return classCache.value[key]
  let result = 'normal'
  if (value < 0) result = 'negative'
  else if (value > 50) result = 'warning'
  classCache.value[key] = result
  return result
}

const getEarningsClass = (value: number): string => {
  const key = `earnings-${value}`
  if (classCache.value[key]) return classCache.value[key]
  let result = 'neutral'
  if (value < 0) result = 'negative'
  else if (value > 0) result = 'positive'
  classCache.value[key] = result
  return result
}

const getGrowthClass = (value: number): string => {
  const key = `growth-${value}`
  if (classCache.value[key]) return classCache.value[key]
  let result = 'neutral'
  if (value > 0) result = 'positive'
  else if (value < 0) result = 'negative'
  classCache.value[key] = result
  return result
}

const getMarginClass = (value: number): string => {
  const key = `margin-${value}`
  if (classCache.value[key]) return classCache.value[key]
  let result = 'negative'
  if (value > 20) result = 'excellent'
  else if (value > 10) result = 'good'
  else if (value > 0) result = 'normal'
  classCache.value[key] = result
  return result
}

const getROEClass = (value: number): string => {
  const key = `roe-${value}`
  if (classCache.value[key]) return classCache.value[key]
  let result = 'negative'
  if (value > 15) result = 'excellent'
  else if (value > 10) result = 'good'
  else if (value > 0) result = 'normal'
  classCache.value[key] = result
  return result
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
