<template>
  <div class="institutional-holdings-section">
    <div class="section-header">
      <h3 class="section-title">机构持股明细</h3>
      <div class="section-actions">
        <el-button 
          :loading="loading" 
          @click="refresh"
          size="small"
          type="primary"
        >
          刷新
        </el-button>
      </div>
    </div>

    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="5" animated />
    </div>

    <div v-else-if="error" class="error-container">
      <el-alert
        :title="error"
        type="error"
        show-icon
        :closable="false"
      />
    </div>

    <div v-else-if="data" class="data-container">
      <!-- 时期选择器 -->
      <div v-if="showMultiplePeriods && data.periods.length > 1" class="period-selector">
        <el-select 
          v-model="selectedPeriodIndex" 
          placeholder="选择时期"
          @change="handlePeriodChange"
          size="small"
        >
          <el-option
            v-for="(period, index) in data.periods"
            :key="period.endDate"
            :label="period.endDate"
            :value="index"
          />
        </el-select>
      </div>

      <!-- 当前时期数据 -->
      <div v-if="currentPeriod" class="period-data">
        <div class="period-header">
          <h4 class="period-title">截止日期: {{ currentPeriod.endDate }}</h4>
          <div class="period-summary">
            <span class="summary-item">
              机构数量: {{ currentPeriod.holdings.length }}家
            </span>
          </div>
        </div>

        <!-- 数据表格 -->
        <div class="table-container">
          <el-table
            :data="currentPeriod.holdings"
            stripe
            border
            size="small"
            :max-height="400"
            class="holdings-table"
          >
            <el-table-column
              prop="name"
              label="股东名称"
              min-width="200"
              show-overflow-tooltip
            >
              <template #default="{ row }">
                <div class="shareholder-name">
                  {{ row.name }}
                </div>
              </template>
            </el-table-column>

            <el-table-column
              prop="shares"
              label="持股数(股)"
              width="120"
              align="right"
            >
              <template #default="{ row }">
                <div class="shares-value">
                  {{ formatShares(row.shares) }}
                </div>
              </template>
            </el-table-column>

            <el-table-column
              prop="circulatingRatio"
              label="占流通股比(%)"
              width="120"
              align="right"
            >
              <template #default="{ row }">
                <div class="ratio-value">
                  {{ formatRatio(row.circulatingRatio) }}
                </div>
              </template>
            </el-table-column>

            <el-table-column
              prop="type"
              label="股东性质"
              width="100"
              align="center"
            >
              <template #default="{ row }">
                <el-tag 
                  :type="getTypeTagType(row.type)"
                  size="small"
                >
                  {{ row.type }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column
              prop="change"
              label="增减情况(股)"
              width="120"
              align="right"
            >
              <template #default="{ row }">
                <div 
                  class="change-value"
                  :class="getChangeClass(row.change)"
                >
                  {{ formatChange(row.change) }}
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 无数据提示 -->
      <div v-else class="no-data">
        <el-empty description="暂无机构持股明细数据" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, readonly } from 'vue'
import { ElButton, ElSelect, ElOption, ElTable, ElTableColumn, ElTag, ElSkeleton, ElAlert, ElEmpty } from 'element-plus'
import type { 
  InstitutionalHoldingsSectionProps, 
  CompleteInstitutionalHoldingsData,
  InstitutionalHoldingsData
} from '../../modules/market/types/institutionalHoldingsTypes'
import { parseInstitutionalHoldingsData, formatShares, formatRatio, formatChange } from '../../modules/market/parsers/institutionalHoldingsParser'
import { marketApi } from '../../modules/market/marketApi'

// Props
const props = withDefaults(defineProps<InstitutionalHoldingsSectionProps>(), {
  limit: 30,
  showMultiplePeriods: true
})

// 响应式数据
const loading = ref(false)
const error = ref<string | null>(null)
const data = ref<CompleteInstitutionalHoldingsData | null>(null)
const selectedPeriodIndex = ref(0)

// 计算属性
const currentPeriod = computed((): InstitutionalHoldingsData | null => {
  if (!data.value || !data.value.periods.length) {
    return null
  }
  
  if (props.showMultiplePeriods && data.value.periods.length > 1) {
    return data.value.periods[selectedPeriodIndex.value] || null
  }
  
  return data.value.latest || data.value.periods[0] || null
})

// 方法
const refresh = async () => {
  loading.value = true
  error.value = null
  
  try {
    // 使用真实API获取数据
    const response = await marketApi.getInstitutionalHoldings(props.symbol, props.market, props.limit)
    
    if (response.data && response.data.content) {
      const parsedData = parseInstitutionalHoldingsData(response.data.content)
      data.value = parsedData
    } else if (response.data && typeof response.data === 'string') {
      // 如果data直接是字符串内容
      const parsedData = parseInstitutionalHoldingsData(response.data)
      data.value = parsedData
    } else if (response.data && response.data.data && response.data.data.content) {
      // 如果数据结构是嵌套的 { data: { data: { content: ... } } }
      const parsedData = parseInstitutionalHoldingsData(response.data.data.content)
      data.value = parsedData
    } else if (response.data && response.data.items && response.data.items.length > 0) {
      // 如果数据结构是 { items: [{ content: ... }] }
      const firstItem = response.data.items[0]
      if (firstItem && firstItem.content) {
        const parsedData = parseInstitutionalHoldingsData(firstItem.content)
        data.value = parsedData
      } else if (firstItem && typeof firstItem === 'string') {
        const parsedData = parseInstitutionalHoldingsData(firstItem)
        data.value = parsedData
      } else {
        console.log('items[0]格式不符合预期:', firstItem)
        error.value = '数据格式不符合预期'
      }
    } else {
      // 如果API返回的数据格式不符合预期
      console.log('API返回数据格式不符合预期')
      error.value = 'API返回数据格式不符合预期'
    }
  } catch (err) {
    console.log('获取机构持股数据失败:', err)
    error.value = err instanceof Error ? err.message : '获取数据失败'
  } finally {
    loading.value = false
  }
}

const handlePeriodChange = (index: number) => {
  selectedPeriodIndex.value = index
}

const getTypeTagType = (type: string): 'success' | 'warning' | 'danger' | 'primary' | 'info' => {
  const typeMap: Record<string, 'success' | 'warning' | 'danger' | 'primary' | 'info'> = {
    '保险理财': 'warning',
    '保险公司': 'warning',
    '一般法人': 'info',
    '基金': 'success',
    'QFII': 'primary',
    '社保基金': 'danger'
  }
  return typeMap[type] || 'info'
}

const getChangeClass = (change: string): string => {
  if (change.includes('新进')) {
    return 'change-new'
  } else if (change.includes('不变')) {
    return 'change-unchanged'
  } else if (change.includes('-') || change.includes('减少')) {
    return 'change-decrease'
  } else if (change.includes('+') || /\d/.test(change)) {
    return 'change-increase'
  }
  return ''
}

// 生命周期
onMounted(() => {
  refresh()
})

// 暴露给父组件的方法和数据
defineExpose({
  loading: readonly(loading),
  error: readonly(error),
  data: readonly(data),
  refresh
})
</script>

<style scoped>
.institutional-holdings-section {
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.section-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.loading-container,
.error-container {
  padding: 20px;
}

.data-container {
  margin-top: 16px;
}

.period-selector {
  margin-bottom: 16px;
}

.period-data {
  margin-top: 16px;
}

.period-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 6px;
}

.period-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.period-summary {
  display: flex;
  gap: 16px;
}

.summary-item {
  font-size: 14px;
  color: #606266;
}

.table-container {
  margin-top: 12px;
}

.holdings-table {
  width: 100%;
}

.shareholder-name {
  font-weight: 500;
  color: #303133;
}

.shares-value,
.ratio-value {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
}

.change-value {
  font-weight: 500;
}

.change-new {
  color: #67c23a;
}

.change-increase {
  color: #f56c6c;
}

.change-decrease {
  color: #409eff;
}

.change-unchanged {
  color: #909399;
}

.no-data {
  padding: 40px;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .institutional-holdings-section {
    padding: 12px;
  }
  
  .section-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .period-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .period-summary {
    flex-direction: column;
    gap: 4px;
  }
}
</style>

