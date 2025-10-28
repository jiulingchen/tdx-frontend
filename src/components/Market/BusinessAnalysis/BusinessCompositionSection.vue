<template>
  <div class="business-composition-content">
    <!-- 时间段选择器 -->
    <div class="time-period-selector" v-if="timePeriods.length > 1">
      <div class="selector-title">数据时间段：</div>
      <div class="period-buttons">
        <button 
          v-for="(period, index) in timePeriods" 
          :key="index"
          :class="['period-btn', { active: selectedPeriodIndex === index }]"
          @click="handlePeriodChange(index)"
        >
          {{ period.date }}
        </button>
      </div>
    </div>

    <!-- 维度选择器 -->
    <div class="dimension-selector" v-if="currentPeriodData">
      <div class="selector-title">分析维度：</div>
      <div class="dimension-buttons">
        <button 
          v-for="(_, key) in currentPeriodData.dimensions" 
          :key="key"
          :class="['dimension-btn', { active: selectedDimension === key }]"
          @click="handleDimensionChange(key)"
        >
          {{ getDimensionLabel(key) }}
        </button>
      </div>
    </div>

    <!-- 构成分析表格 -->
    <div class="composition-table-module" v-if="currentTableData.length > 0">
      <div class="table-title">
        <span>{{ getDimensionLabel(selectedDimension) }}构成分析</span>
        <span class="table-subtitle" v-if="currentPeriodData">{{ currentPeriodData.date }}</span>
      </div>
      <el-table 
        :data="paginatedTableData" 
        stripe 
        class="composition-table full-width-table" 
        size="small"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: '600' }"
        :row-key="(row: CompositionTableRow, index: number) => `${row.business}-${index}`"
        :max-height="400"
        v-loading="isTableLoading"
        :default-sort="{ prop: 'revenue', order: 'descending' }"
      >
        <el-table-column prop="business" label="项目名" min-width="150" align="left">
          <template #default="{ row }">
            <span class="business-name">{{ row.business }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="revenue" label="营业收入(元)" min-width="120" align="center">
          <template #default="{ row }">
            <span class="revenue-text">{{ row.revenue }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="revenueRatio" label="收入比例" min-width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getRatioType(row.revenueRatio)" size="small">
              {{ row.revenueRatio }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="cost" label="营业成本(元)" min-width="120" align="center">
          <template #default="{ row }">
            <span class="cost-text">{{ row.cost }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="costRatio" label="成本比例" min-width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getCostRatioType(row.costRatio)" size="small">
              {{ row.costRatio }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="profit" label="营业利润(元)" min-width="120" align="center">
          <template #default="{ row }">
            <span class="profit-text">{{ row.profit }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="profitRatio" label="利润比例" min-width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getRatioType(row.profitRatio)" size="small">
              {{ row.profitRatio }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="margin" label="毛利率" min-width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="getMarginType(row.margin)" size="small">
              {{ row.margin }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页器 -->
    <div class="pagination-container" v-if="currentTableData.length > pageSize">
      <el-pagination
        v-model:current-page="currentPage"
        :page-size="pageSize"
        :total="currentTableData.length"
        layout="prev, pager, next, total"
        small
        @current-change="handlePageChange"
      />
    </div>

    <!-- 构成分析说明 -->
    <div class="analysis-module" v-if="data.analysis">
      <div class="analysis-content">
        {{ data.analysis }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import type { BusinessCompositionData } from '@/modules/market/types/businessAnalysisTypes'

// 表格行数据类型
interface CompositionTableRow {
  business: string
  revenue: string
  revenueRatio: string
  cost: string
  costRatio: string
  profit: string
  profitRatio: string
  margin: string
}

// Props
const props = defineProps<{
  data: BusinessCompositionData
}>()

// 响应式状态 - 使用shallowRef优化性能
const selectedPeriodIndex = ref(0)
const selectedDimension = ref<'industry' | 'product' | 'region'>('industry')
const isTableLoading = ref(false)

// 分页状态
const currentPage = ref(1)
const pageSize = ref(20) // 每页显示20条数据

// 防抖处理表格数据变化
let tableUpdateTimer: ReturnType<typeof setTimeout> | null = null

// 表格数据缓存 - 使用shallowRef优化性能
const tableDataCache = shallowRef<Map<string, CompositionTableRow[]>>(new Map())

// 解析多时间段和多维度数据
const timePeriods = computed(() => {
  // 从数据中提取时间段信息
  const periods = []
  
  // 如果有timePeriods数据，直接使用
  if (props.data.timePeriods && props.data.timePeriods.length > 0) {
    return props.data.timePeriods.map((period: any) => ({
      date: period.date,
      dimensions: {
        industry: '行业',
        product: '产品', 
        region: '地区'
      }
    }))
  }
  
  // 否则使用默认时间段
  if (props.data.revenueComposition.length > 0) {
    periods.push({
      date: '2025-06-30',
      dimensions: {
        industry: '行业',
        product: '产品', 
        region: '地区'
      }
    })
  }
  
  return periods
})

// 当前选择的时间段数据
const currentPeriodData = computed(() => {
  return timePeriods.value[selectedPeriodIndex.value] || null
})


// 当前表格数据 - 使用缓存优化
const currentTableData = computed<CompositionTableRow[]>(() => {
  if (!currentPeriodData.value) {
    return []
  }
  
  // 生成缓存键
  const cacheKey = `${selectedPeriodIndex.value}-${selectedDimension.value}`
  
  // 检查缓存
  if (tableDataCache.value.has(cacheKey)) {
    return tableDataCache.value.get(cacheKey)!
  }
  
  let result: CompositionTableRow[] = []
  
  // 如果有timePeriods数据，从对应的时间段和维度获取数据
  if (props.data.timePeriods && props.data.timePeriods.length > 0) {
    const selectedPeriod = props.data.timePeriods[selectedPeriodIndex.value]
    
    if (selectedPeriod && selectedPeriod.dimensions) {
      const dimensionData = selectedPeriod.dimensions[selectedDimension.value]
      
      if (dimensionData && Array.isArray(dimensionData)) {
        result = dimensionData.map((item: any) => ({
          business: item.business,
          revenue: item.revenue,
          revenueRatio: item.revenueRatio,
          cost: item.cost,
          costRatio: item.costRatio,
          profit: item.profit,
          profitRatio: item.profitRatio,
          margin: item.margin
        }))
      }
    }
  }
  
  // 回退到原有的数据结构
  if (result.length === 0) {
    // 使用收入构成数据作为基础
    props.data.revenueComposition.forEach((revenueItem, index) => {
      const profitItem = props.data.profitComposition[index]
      
      result.push({
        business: revenueItem.business,
        revenue: revenueItem.revenue,
        revenueRatio: revenueItem.ratio,
        cost: profitItem?.cost || '待分析',
        costRatio: profitItem?.costRatio || '待分析',
        profit: profitItem?.profit || '待分析',
        profitRatio: profitItem?.ratio || '待分析',
        margin: profitItem?.margin || '待分析'
      })
    })
  }
  
  // 缓存结果
  tableDataCache.value.set(cacheKey, result)
  
  return result
})

// 分页数据计算
const paginatedTableData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return currentTableData.value.slice(start, end)
})

// 分页变化处理
const handlePageChange = (page: number) => {
  currentPage.value = page
  // 滚动到表格顶部
  const tableElement = document.querySelector('.composition-table')
  if (tableElement) {
    tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// 获取维度标签
const getDimensionLabel = (key: string) => {
  const labels: Record<string, string> = {
    industry: '行业',
    product: '产品',
    region: '地区'
  }
  return labels[key] || key
}

// 获取占比标签类型
const getRatioType = (ratio: string) => {
  if (!ratio || ratio === '待分析') return 'info'
  const num = parseFloat(ratio.replace('%', ''))
  if (num >= 50) return 'success'
  if (num >= 30) return 'warning'
  return 'info'
}

// 获取成本比例标签类型
const getCostRatioType = (ratio: string) => {
  if (!ratio || ratio === '待分析') return 'info'
  const num = parseFloat(ratio.replace('%', ''))
  if (num >= 50) return 'danger' // 成本比例高是负面的
  if (num >= 30) return 'warning'
  return 'success'
}

// 获取利润率标签类型
const getMarginType = (margin: string) => {
  if (!margin || margin === '待分析') return 'info'
  const num = parseFloat(margin.replace('%', ''))
  if (num >= 70) return 'success'
  if (num >= 50) return 'warning'
  return 'info'
}

// 防抖处理选择器变化
const handlePeriodChange = (index: number) => {
  if (tableUpdateTimer) {
    clearTimeout(tableUpdateTimer)
  }
  
  isTableLoading.value = true
  tableUpdateTimer = setTimeout(() => {
    selectedPeriodIndex.value = index
    currentPage.value = 1 // 重置分页
    // 清除相关缓存
    const keysToDelete = Array.from(tableDataCache.value.keys()).filter(key => 
      key.startsWith(`${index}-`)
    )
    keysToDelete.forEach(key => tableDataCache.value.delete(key))
    
    isTableLoading.value = false
  }, 100)
}

const handleDimensionChange = (dimension: 'industry' | 'product' | 'region') => {
  if (tableUpdateTimer) {
    clearTimeout(tableUpdateTimer)
  }
  
  isTableLoading.value = true
  tableUpdateTimer = setTimeout(() => {
    selectedDimension.value = dimension
    currentPage.value = 1 // 重置分页
    // 清除相关缓存
    const keysToDelete = Array.from(tableDataCache.value.keys()).filter(key => 
      key.endsWith(`-${dimension}`)
    )
    keysToDelete.forEach(key => tableDataCache.value.delete(key))
    
    isTableLoading.value = false
  }, 100)
}
</script>

<style scoped>
.business-composition-content {
  padding: 20px;
}

/* 时间段选择器 */
.time-period-selector {
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.selector-title {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.period-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.period-btn {
  padding: 6px 12px;
  border: 1px solid #d0d0d0;
  border-radius: 6px;
  background: #ffffff;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.period-btn:hover {
  border-color: #409eff;
  color: #409eff;
}

.period-btn.active {
  background: #409eff;
  border-color: #409eff;
  color: #ffffff;
}

/* 维度选择器 */
.dimension-selector {
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #f0f2f5;
  border-radius: 8px;
  border: 1px solid #d0d0d0;
}

.dimension-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.dimension-btn {
  padding: 6px 12px;
  border: 1px solid #c0c0c0;
  border-radius: 6px;
  background: #ffffff;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dimension-btn:hover {
  border-color: #67c23a;
  color: #67c23a;
}

.dimension-btn.active {
  background: #67c23a;
  border-color: #67c23a;
  color: #ffffff;
}

/* 表格模块 */
.composition-table-module {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  overflow: hidden;
  margin-bottom: 16px;
}

.table-title {
  background: #f5f7fa;
  padding: 12px 16px;
  border-bottom: 1px solid #e0e0e0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-subtitle {
  font-size: 12px;
  color: #999;
  font-weight: normal;
}

.composition-table {
  width: 100%;
  border: none;
}

.analysis-module {
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  overflow: hidden;
}

/* 表格样式 */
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
}

.full-width-table :deep(.el-table__header th:last-child) {
  border-right: none !important;
}

.full-width-table :deep(.el-table__row:hover) {
  background: #f8f9fa !important;
  transform: scale(1.01);
  transition: all 0.2s ease;
}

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

.full-width-table :deep(.el-tag) {
  vertical-align: middle;
  border-radius: 6px;
  font-weight: 600;
  font-size: 12px;
  padding: 4px 8px;
  border: none;
}

.business-name {
  font-weight: 600;
  color: #333;
  font-size: 13px;
}

.revenue-text {
  color: #e67e22;
  font-weight: 600;
  font-size: 12px;
  background: #fff3e0;
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #ffcc02;
}

.cost-text {
  color: #d32f2f;
  font-weight: 600;
  font-size: 12px;
  background: #ffebee;
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #ffcdd2;
}

.profit-text {
  color: #27ae60;
  font-weight: 600;
  font-size: 12px;
  background: #e8f5e8;
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #28a745;
}

.analysis-content {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  padding: 12px 16px;
  margin: 0;
}

/* 分页器样式 */
.pagination-container {
  display: flex;
  justify-content: center;
  padding: 16px 0;
  margin-top: 16px;
  border-top: 1px solid #e0e0e0;
}

@media (max-width: 768px) {
  .business-composition-content {
    padding: 16px;
  }
  
  .table-title {
    padding: 10px 12px;
    font-size: 13px;
  }
  
  .analysis-content {
    padding: 10px 12px;
    font-size: 12px;
  }
  
  .business-name,
  .revenue-text,
  .cost-text,
  .profit-text {
    font-size: 11px;
  }
}
</style>
