<template>
  <div class="rating-prediction-container">
    <div class="section-content">
      <el-skeleton v-if="loading" :rows="5" animated />
      
      <div v-else-if="ratingData" class="rating-modules">
        <!-- 综合评级表格 -->
        <div class="rating-module" v-if="ratingData.comprehensiveRating.length > 0">
          <div class="module-title">
            <el-icon class="title-icon"><DataAnalysis /></el-icon>
            <span>综合评级统计</span>
          </div>
          
          <el-table 
            :data="paginatedComprehensiveRating" 
            stripe 
            class="rating-table full-width-table" 
            size="small"
            :virtual-scrolling="true"
            :virtual-scroll-item-size="40"
          >
            <el-table-column prop="timePeriod" label="时间段" min-width="100" align="center" />
            <el-table-column prop="ratingIndex" label="评级指数" min-width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="getRatingIndexType(row.ratingIndex)" size="small">
                  {{ row.ratingIndex }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="comprehensiveRating" label="综合评级" min-width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="getRatingType(row.comprehensiveRating)" size="small">
                  {{ row.comprehensiveRating }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="buyCount" label="买入" min-width="80" align="center" />
            <el-table-column prop="overweightCount" label="增持" min-width="80" align="center" />
            <el-table-column prop="neutralCount" label="中性" min-width="80" align="center" />
            <el-table-column prop="underweightCount" label="减持" min-width="80" align="center" />
            <el-table-column prop="sellCount" label="卖出" min-width="80" align="center" />
          </el-table>
          
          <!-- 综合评级统计分页 -->
          <div class="pagination-container" v-if="ratingData.comprehensiveRating.length > pageSize">
            <el-pagination
              v-model:current-page="comprehensiveCurrentPage"
              v-model:page-size="comprehensivePageSize"
              :page-sizes="[5, 10, 15, 20]"
              :total="ratingData.comprehensiveRating.length"
              layout="total, sizes, prev, pager, next, jumper"
              background
              small
            />
          </div>
        </div>

        <!-- 研究报告表格 -->
        <div class="rating-module" v-if="ratingData.researchReports.length > 0">
          <div class="module-title">
            <el-icon class="title-icon"><Document /></el-icon>
            <span>研究报告</span>
          </div>
          
          <el-table 
            :data="paginatedResearchReports" 
            stripe 
            class="rating-table full-width-table" 
            max-height="400" 
            size="small"
            :virtual-scrolling="true"
            :virtual-scroll-item-size="40"
          >
            <el-table-column prop="date" label="发生日期" min-width="110" align="center" />
            <el-table-column prop="institution" label="评级机构" min-width="100" align="center" />
            <el-table-column prop="currentRating" label="本期" min-width="80" align="center">
              <template #default="{ row }">
                <el-tag :type="getRatingType(row.currentRating)" size="small">
                  {{ row.currentRating }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="previousRating" label="上期" min-width="80" align="center">
              <template #default="{ row }">
                <el-tag :type="getRatingType(row.previousRating)" size="small">
                  {{ row.previousRating }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="reportPrice" label="报告日价格(元)" min-width="120" align="center">
              <template #default="{ row }">
                <span v-if="row.reportPrice && row.reportPrice !== '-'" class="price-text">
                  {{ row.reportPrice }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="targetPrice" label="目标价格(元)" min-width="120" align="center">
              <template #default="{ row }">
                <span v-if="row.targetPrice && row.targetPrice !== '-'" class="price-text">
                  {{ row.targetPrice }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 研究报告分页 -->
          <div class="pagination-container" v-if="ratingData.researchReports.length > pageSize">
            <el-pagination
              v-model:current-page="researchCurrentPage"
              v-model:page-size="researchPageSize"
              :page-sizes="[5, 10, 15, 20]"
              :total="ratingData.researchReports.length"
              layout="total, sizes, prev, pager, next, jumper"
              background
              small
            />
          </div>
        </div>

        <!-- 每股收益预测 -->
        <div class="rating-module" v-if="ratingData.earningsForecast.length > 0">
          <div class="module-title">
            <el-icon class="title-icon"><Money /></el-icon>
            <span>每股收益预测</span>
          </div>
          
          <el-table 
            :data="paginatedEarningsForecast" 
            stripe 
            class="rating-table full-width-table" 
            max-height="400" 
            size="small"
            :virtual-scrolling="true"
            :virtual-scroll-item-size="40"
          >
            <el-table-column prop="date" label="发生日期" min-width="110" align="center" />
            <el-table-column prop="institution" label="预测机构" min-width="100" align="center" />
            <el-table-column prop="researcher" label="研究员" min-width="120" />
            <el-table-column prop="currentYear" label="2024年" min-width="90" align="center">
              <template #default="{ row }">
                <span v-if="row.currentYear && row.currentYear !== '-'" class="price-text">
                  {{ row.currentYear }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="year2025" label="2025年" min-width="90" align="center">
              <template #default="{ row }">
                <span v-if="row.year2025 && row.year2025 !== '-'" class="price-text">
                  {{ row.year2025 }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="year2026" label="2026年" min-width="90" align="center">
              <template #default="{ row }">
                <span v-if="row.year2026 && row.year2026 !== '-'" class="price-text">
                  {{ row.year2026 }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="year2027" label="2027年" min-width="90" align="center">
              <template #default="{ row }">
                <span v-if="row.year2027 && row.year2027 !== '-'" class="price-text">
                  {{ row.year2027 }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 每股收益预测分页 -->
          <div class="pagination-container" v-if="ratingData.earningsForecast.length > pageSize">
            <el-pagination
              v-model:current-page="earningsCurrentPage"
              v-model:page-size="earningsPageSize"
              :page-sizes="[5, 10, 15, 20]"
              :total="ratingData.earningsForecast.length"
              layout="total, sizes, prev, pager, next, jumper"
              background
              small
            />
          </div>
        </div>

        <!-- 净利润预测 -->
        <div class="rating-module" v-if="ratingData.profitForecast.length > 0">
          <div class="module-title">
            <el-icon class="title-icon"><TrendCharts /></el-icon>
            <span>净利润预测</span>
          </div>
          
          <el-table 
            :data="paginatedProfitForecast" 
            stripe 
            class="rating-table full-width-table" 
            max-height="400" 
            size="small"
            :virtual-scrolling="true"
            :virtual-scroll-item-size="40"
          >
            <el-table-column prop="date" label="发生日期" min-width="110" align="center" />
            <el-table-column prop="institution" label="预测机构" min-width="100" align="center" />
            <el-table-column prop="researcher" label="研究员" min-width="120" />
            <el-table-column prop="currentYear" label="2024年" min-width="100" align="center">
              <template #default="{ row }">
                <span v-if="row.currentYear && row.currentYear !== '-'" class="price-text">
                  {{ row.currentYear }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="year2025" label="2025年" min-width="100" align="center">
              <template #default="{ row }">
                <span v-if="row.year2025 && row.year2025 !== '-'" class="price-text">
                  {{ row.year2025 }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="year2026" label="2026年" min-width="100" align="center">
              <template #default="{ row }">
                <span v-if="row.year2026 && row.year2026 !== '-'" class="price-text">
                  {{ row.year2026 }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="year2027" label="2027年" min-width="100" align="center">
              <template #default="{ row }">
                <span v-if="row.year2027 && row.year2027 !== '-'" class="price-text">
                  {{ row.year2027 }}
                </span>
                <span v-else class="no-data">-</span>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 净利润预测分页 -->
          <div class="pagination-container" v-if="ratingData.profitForecast.length > pageSize">
            <el-pagination
              v-model:current-page="profitCurrentPage"
              v-model:page-size="profitPageSize"
              :page-sizes="[5, 10, 15, 20]"
              :total="ratingData.profitForecast.length"
              layout="total, sizes, prev, pager, next, jumper"
              background
              small
            />
          </div>
        </div>

        <!-- 评级说明 -->
        <div class="rating-module" v-if="ratingData.ratingExplanation">
          <div class="module-title">
            <el-icon class="title-icon"><InfoFilled /></el-icon>
            <span>评级说明</span>
          </div>
          
          <div class="explanation-content">
            <pre class="explanation-text">{{ ratingData.ratingExplanation }}</pre>
          </div>
        </div>
      </div>
      
      <el-empty v-else description="暂无研报评级预测数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { TrendCharts, DataAnalysis, Document, Money, InfoFilled } from '@element-plus/icons-vue'
import type { ResearchRatingData } from '../../../modules/market/researchReportsParser'

interface Props {
  loading?: boolean
  ratingData?: ResearchRatingData | null
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  ratingData: null
})

// 分页配置
const pageSize = 5

// 综合评级统计分页
const comprehensiveCurrentPage = ref(1)
const comprehensivePageSize = ref(pageSize)

// 研究报告分页
const researchCurrentPage = ref(1)
const researchPageSize = ref(pageSize)

// 每股收益预测分页
const earningsCurrentPage = ref(1)
const earningsPageSize = ref(pageSize)

// 净利润预测分页
const profitCurrentPage = ref(1)
const profitPageSize = ref(pageSize)

// 计算分页后的数据
const paginatedComprehensiveRating = computed(() => {
  if (!props.ratingData?.comprehensiveRating) return []
  const start = (comprehensiveCurrentPage.value - 1) * comprehensivePageSize.value
  const end = start + comprehensivePageSize.value
  return props.ratingData.comprehensiveRating.slice(start, end)
})

const paginatedResearchReports = computed(() => {
  if (!props.ratingData?.researchReports) return []
  const start = (researchCurrentPage.value - 1) * researchPageSize.value
  const end = start + researchPageSize.value
  return props.ratingData.researchReports.slice(start, end)
})

const paginatedEarningsForecast = computed(() => {
  if (!props.ratingData?.earningsForecast) return []
  const start = (earningsCurrentPage.value - 1) * earningsPageSize.value
  const end = start + earningsPageSize.value
  return props.ratingData.earningsForecast.slice(start, end)
})

const paginatedProfitForecast = computed(() => {
  if (!props.ratingData?.profitForecast) return []
  const start = (profitCurrentPage.value - 1) * profitPageSize.value
  const end = start + profitPageSize.value
  return props.ratingData.profitForecast.slice(start, end)
})

// 获取评级指数标签类型
const getRatingIndexType = (index: number): string => {
  if (index >= 1.0 && index <= 1.09) return 'success' // 买入
  if (index >= 1.10 && index <= 2.09) return 'warning' // 增持
  if (index >= 2.10 && index <= 3.09) return 'info' // 中性
  if (index >= 3.10 && index <= 4.09) return 'warning' // 减持
  if (index >= 4.10 && index <= 5.00) return 'danger' // 卖出
  return 'info'
}

// 获取评级标签类型
const getRatingType = (rating: string): string => {
  switch (rating) {
    case '买入':
      return 'success'
    case '增持':
      return 'warning'
    case '中性':
      return 'info'
    case '减持':
      return 'warning'
    case '卖出':
      return 'danger'
    default:
      return 'info'
  }
}
</script>

<style scoped>
.rating-prediction-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.section-header {
  background: #f8f9fa;
  color: #303133;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #ebeef5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 24px;
  color: #409eff;
}

.header-content {
  display: flex;
  flex-direction: column;
}

.header-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.header-subtitle {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 2px;
}

.section-content {
  padding: 24px;
}

.rating-modules {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.rating-module {
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.rating-module:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  transform: translateY(-1px);
}

.module-title {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 1px solid #dee2e6;
  font-size: 15px;
}

.title-icon {
  color: #409eff;
}

.rating-table {
  width: 100%;
  border-radius: 0 0 12px 12px;
  overflow: hidden;
}

/* 让表格铺满显示区域 */
.full-width-table {
  width: 100% !important;
  border: none !important;
}

.full-width-table :deep(.el-table__body-wrapper) {
  width: 100% !important;
}

.full-width-table :deep(.el-table__header-wrapper) {
  width: 100% !important;
}

.full-width-table :deep(.el-table) {
  width: 100% !important;
  border: none !important;
  border-radius: 0 !important;
}

.full-width-table :deep(.el-table__header) {
  background: #f8f9fa;
  width: 100% !important;
  border: none !important;
}

/* 统一表头样式 */
.full-width-table :deep(.el-table__header-wrapper) {
  background: #f8f9fa;
}

.full-width-table :deep(.el-table__header th) {
  background: #f8f9fa !important;
  color: #2c3e50 !important;
  font-weight: 600 !important;
  font-size: 14px !important;
  text-align: center !important;
  border-bottom: 2px solid #dee2e6 !important;
  border-right: 1px solid #e9ecef !important;
  padding: 14px 8px !important;
  height: 50px !important;
  vertical-align: middle !important;
  position: relative;
}

.full-width-table :deep(.el-table__header th:last-child) {
  border-right: none !important;
}

.full-width-table :deep(.el-table__header .cell) {
  font-weight: 600 !important;
  color: #2c3e50 !important;
  font-size: 14px !important;
  line-height: 1.4 !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}

.full-width-table :deep(.el-table__row:hover) {
  background: #f8f9fa !important;
  transform: scale(1.01);
  transition: all 0.2s ease;
}

/* 统一表格行高度 */
.full-width-table :deep(.el-table__row) {
  height: 44px !important;
  transition: all 0.2s ease;
}

.full-width-table :deep(.el-table td) {
  padding: 10px 8px !important;
  height: 44px !important;
  vertical-align: middle !important;
  border-bottom: 1px solid #f1f3f4 !important;
  border-right: 1px solid #f1f3f4 !important;
  background: #ffffff !important;
}

.full-width-table :deep(.el-table td:last-child) {
  border-right: none !important;
}

.full-width-table :deep(.el-table td .cell) {
  font-size: 13px !important;
  color: #495057 !important;
  line-height: 1.4 !important;
  font-weight: 500;
}

.full-width-table :deep(.el-table th) {
  padding: 8px 0 !important;
  height: 40px !important;
  vertical-align: middle !important;
}

/* 确保标签在行中垂直居中 */
.full-width-table :deep(.el-tag) {
  margin: 0;
  vertical-align: middle;
  border-radius: 6px;
  font-weight: 600;
  font-size: 12px;
  padding: 4px 8px;
  border: none;
}

/* 确保文本在单元格中垂直居中 */
.full-width-table :deep(.cell) {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  line-height: 1.2;
}

.price-text {
  color: #e67e22;
  font-weight: 700;
  font-size: 13px;
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #ffcc02;
}

.no-data {
  color: #adb5bd;
  font-style: italic;
  font-weight: 400;
  opacity: 0.7;
}

.explanation-content {
  padding: 16px;
  background: #f8f9fa;
}

.explanation-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
  word-break: break-word;
}

/* 分页组件样式 */
.pagination-container {
  padding: 16px 20px;
  background: #f8f9fa;
  border-top: 1px solid #dee2e6;
  display: flex;
  justify-content: center;
  align-items: center;
}

.pagination-container :deep(.el-pagination) {
  --el-pagination-font-size: 13px;
  --el-pagination-bg-color: #ffffff;
  --el-pagination-text-color: #606266;
  --el-pagination-border-radius: 6px;
  --el-pagination-button-color: #606266;
  --el-pagination-button-bg-color: #ffffff;
  --el-pagination-button-disabled-color: #c0c4cc;
  --el-pagination-button-disabled-bg-color: #f5f7fa;
  --el-pagination-hover-color: #409eff;
}

.pagination-container :deep(.el-pagination .el-pager li) {
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin: 0 2px;
  min-width: 28px;
  height: 28px;
  line-height: 26px;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.pagination-container :deep(.el-pagination .el-pager li:hover) {
  background: #409eff;
  color: #ffffff;
  border-color: #409eff;
  transform: translateY(-1px);
}

.pagination-container :deep(.el-pagination .el-pager li.is-active) {
  background: #409eff;
  color: #ffffff;
  border-color: #409eff;
  font-weight: 600;
}

.pagination-container :deep(.el-pagination .btn-prev),
.pagination-container :deep(.el-pagination .btn-next) {
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  width: 28px;
  height: 28px;
  line-height: 26px;
  font-size: 13px;
  transition: all 0.2s ease;
}

.pagination-container :deep(.el-pagination .btn-prev:hover),
.pagination-container :deep(.el-pagination .btn-next:hover) {
  background: #409eff;
  color: #ffffff;
  border-color: #409eff;
  transform: translateY(-1px);
}
</style>
