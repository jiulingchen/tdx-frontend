<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-text">
          <span class="header-title">数据质量详情</span>
          <span class="header-subtitle">{{ data ? `${data.symbol} (${data.market}) - ${data.category}` : '证券数据质量分析' }}</span>
        </div>
      </div>
      <div class="header-right">
        <el-button 
          type="primary" 
          size="small" 
          :icon="Refresh" 
          @click="handleRefresh"
          :loading="loading"
        >
          刷新
        </el-button>
      </div>
    </div>
    
    <!-- 错误提示 -->
    <el-alert
      v-if="displayError"
      :title="displayError"
      type="warning"
      show-icon
      closable
      @close="localError = ''"
      style="margin: 16px;"
    />
    
    <div v-if="data" class="data-quality-content">
      <!-- 查询参数输入 -->
      <div class="query-section">
        <el-form :inline="true" :model="queryParams" class="query-form">
          <el-form-item label="证券代码">
            <StockSelect
              v-model="queryParams.symbol"
              :market="queryParams.market"
              placeholder="输入代码或名称搜索"
              style="width: 200px"
              @select="handleStockSelect"
            />
          </el-form-item>
          <el-form-item label="市场">
            <el-select v-model="queryParams.market" style="width: 100px" @change="handleMarketChange">
              <el-option label="SH" value="SH" />
              <el-option label="SZ" value="SZ" />
            </el-select>
          </el-form-item>
          <el-form-item label="数据类型">
            <el-select v-model="queryParams.category" style="width: 100px">
              <el-option label="日线" value="day" />
              <el-option label="周线" value="week" />
              <el-option label="月线" value="month" />
              <el-option label="分钟" value="minute" />
            </el-select>
          </el-form-item>
          <el-form-item label="数量">
            <el-input-number v-model="queryParams.limit" :min="1" :max="1000" style="width: 100px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery" :loading="loading">查询</el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 总体质量评分 -->
      <div class="overall-quality" :class="qualityLevelClass">
        <div class="quality-header">
          <div class="quality-score">
            <div class="score-value">{{ data.overall_quality.score }}</div>
            <div class="score-label">总体评分</div>
          </div>
          <div class="quality-info">
            <div class="quality-level">
              <el-tag :type="getLevelTagType(data.overall_quality.level)" size="large">
                {{ getLevelText(data.overall_quality.level) }}
              </el-tag>
            </div>
            <div class="quality-breakdown">
              <div class="breakdown-item">
                <span class="label">报价评分:</span>
                <span class="value">{{ data.overall_quality.quote_score }}</span>
              </div>
              <div class="breakdown-item">
                <span class="label">K线评分:</span>
                <span class="value">{{ data.overall_quality.bars_score }}</span>
              </div>
            </div>
          </div>
        </div>
        <div v-if="data.overall_quality.issues.length > 0" class="quality-issues">
          <div class="issues-title">问题:</div>
          <ul class="issues-list">
            <li v-for="(issue, index) in data.overall_quality.issues" :key="index">{{ issue }}</li>
          </ul>
        </div>
        <div v-if="data.overall_quality.recommendations.length > 0" class="quality-recommendations">
          <div class="recommendations-title">建议:</div>
          <ul class="recommendations-list">
            <li v-for="(rec, index) in data.overall_quality.recommendations" :key="index">{{ rec }}</li>
          </ul>
        </div>
      </div>
      
      <!-- 报价数据质量 -->
      <div class="quality-section">
        <div class="section-header">
          <h3>报价数据质量</h3>
          <el-tag :type="data.quote_quality.has_nulls ? 'danger' : 'success'">
            {{ data.quote_quality.has_nulls ? '存在空值' : '无空值' }}
          </el-tag>
        </div>
        <div class="quality-metrics">
          <div class="metric-card">
            <div class="metric-label">数据完整性</div>
            <div class="metric-value">{{ data.quote_quality.data_completeness }}%</div>
            <el-progress 
              :percentage="data.quote_quality.data_completeness" 
              :color="getCompletenessColor(data.quote_quality.data_completeness)"
              :stroke-width="8"
            />
          </div>
          <div class="metric-card">
            <div class="metric-label">空值数量</div>
            <div class="metric-value">{{ data.quote_quality.null_count }}</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">空值比例</div>
            <div class="metric-value">{{ data.quote_quality.null_percentage.toFixed(2) }}%</div>
          </div>
        </div>
        <div class="fields-quality">
          <h4>字段质量详情</h4>
          <el-table :data="quoteFieldsData" style="width: 100%" size="small" max-height="300">
            <el-table-column prop="field" label="字段" width="120"></el-table-column>
            <el-table-column prop="value" label="值" width="150">
              <template #default="scope">
                <span v-if="scope.row.value !== null && scope.row.value !== undefined">
                  {{ formatValue(scope.row.value) }}
                </span>
                <span v-else class="null-value">null</span>
              </template>
            </el-table-column>
            <el-table-column prop="has_null" label="有空值" width="100" align="center">
              <template #default="scope">
                <el-tag :type="scope.row.has_null ? 'danger' : 'success'" size="small">
                  {{ scope.row.has_null ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="null_count" label="空值数量" width="120" align="center"></el-table-column>
            <el-table-column prop="null_percentage" label="空值比例" width="120" align="center">
              <template #default="scope">
                {{ scope.row.null_percentage.toFixed(2) }}%
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div v-if="data.quote_quality.suggestions.length > 0" class="suggestions">
          <h4>建议</h4>
          <ul>
            <li v-for="(suggestion, index) in data.quote_quality.suggestions" :key="index">{{ suggestion }}</li>
          </ul>
        </div>
      </div>
      
      <!-- K线数据质量 -->
      <div class="quality-section">
        <div class="section-header">
          <h3>K线数据质量</h3>
          <el-tag :type="data.bars_quality.has_nulls ? 'danger' : 'success'">
            {{ data.bars_quality.has_nulls ? '存在空值' : '无空值' }}
          </el-tag>
        </div>
        <div class="quality-metrics">
          <div class="metric-card">
            <div class="metric-label">数据完整性</div>
            <div class="metric-value">{{ data.bars_quality.data_completeness }}%</div>
            <el-progress 
              :percentage="data.bars_quality.data_completeness" 
              :color="getCompletenessColor(data.bars_quality.data_completeness)"
              :stroke-width="8"
            />
          </div>
          <div class="metric-card">
            <div class="metric-label">K线数量</div>
            <div class="metric-value">{{ data.bars_quality.bars_count }}</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">空值数量</div>
            <div class="metric-value">{{ data.bars_quality.null_count }}</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">空值比例</div>
            <div class="metric-value">{{ data.bars_quality.null_percentage.toFixed(2) }}%</div>
          </div>
        </div>
        <div class="fields-quality">
          <h4>字段质量详情</h4>
          <el-table :data="barsFieldsData" style="width: 100%" size="small" max-height="400">
            <el-table-column prop="field" label="字段" width="120" fixed></el-table-column>
            <el-table-column prop="data_count" label="数据数量" width="120" align="center"></el-table-column>
            <el-table-column prop="null_count" label="空值数量" width="120" align="center"></el-table-column>
            <el-table-column prop="null_percentage" label="空值比例" width="120" align="center">
              <template #default="scope">
                {{ scope.row.null_percentage.toFixed(2) }}%
              </template>
            </el-table-column>
            <el-table-column prop="has_nulls" label="有空值" width="100" align="center">
              <template #default="scope">
                <el-tag :type="scope.row.has_nulls ? 'danger' : 'success'" size="small">
                  {{ scope.row.has_nulls ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="统计信息" min-width="300">
              <template #default="scope">
                <div class="statistics-info">
                  <div class="stat-item">
                    <span class="stat-label">均值:</span>
                    <span class="stat-value">{{ formatNumber(scope.row.statistics.mean) }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">中位数:</span>
                    <span class="stat-value">{{ formatNumber(scope.row.statistics.median) }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">标准差:</span>
                    <span class="stat-value">{{ formatNumber(scope.row.statistics.std) }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">最小值:</span>
                    <span class="stat-value">{{ formatNumber(scope.row.statistics.min) }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">最大值:</span>
                    <span class="stat-value">{{ formatNumber(scope.row.statistics.max) }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div v-if="data.bars_quality.suggestions.length > 0" class="suggestions">
          <h4>建议</h4>
          <ul>
            <li v-for="(suggestion, index) in data.bars_quality.suggestions" :key="index">{{ suggestion }}</li>
          </ul>
        </div>
      </div>
      
      <!-- 时间戳信息 -->
      <div class="timestamp-info">
        <span>数据更新时间: {{ formatTime(data.timestamp) }}</span>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <div class="query-section">
        <el-form :inline="true" :model="queryParams" class="query-form">
          <el-form-item label="证券代码">
            <StockSelect
              v-model="queryParams.symbol"
              :market="queryParams.market"
              placeholder="输入代码或名称搜索"
              style="width: 200px"
              @select="handleStockSelect"
            />
          </el-form-item>
          <el-form-item label="市场">
            <el-select v-model="queryParams.market" style="width: 100px" @change="handleMarketChange">
              <el-option label="SH" value="SH" />
              <el-option label="SZ" value="SZ" />
            </el-select>
          </el-form-item>
          <el-form-item label="数据类型">
            <el-select v-model="queryParams.category" style="width: 100px">
              <el-option label="日线" value="day" />
              <el-option label="周线" value="week" />
              <el-option label="月线" value="month" />
              <el-option label="分钟" value="minute" />
            </el-select>
          </el-form-item>
          <el-form-item label="数量">
            <el-input-number v-model="queryParams.limit" :min="1" :max="1000" style="width: 100px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery" :loading="loading">查询</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { TrendCharts, Refresh } from '@element-plus/icons-vue'
import StockSelect from '@/components/StockSelect.vue'
import type { DataQualityDetail } from '@/modules/toolbox'

const props = defineProps<{
  data: DataQualityDetail | null
  loading?: boolean
  error?: string | null
}>()

const emit = defineEmits<{
  'query': [params: { symbol: string; market: string; category: string; limit: number }]
  'refresh': []
}>()

const localError = ref<string>('')

// 使用计算属性合并外部错误和本地错误
const displayError = computed(() => {
  return props.error || localError.value || ''
})

const queryParams = ref({
  symbol: '',
  market: 'SZ' as 'SH' | 'SZ',
  category: 'day',
  limit: 100
})

// 当有数据时，同步更新查询参数
watch(() => props.data, (newData) => {
  if (newData) {
    queryParams.value.symbol = newData.symbol
    queryParams.value.market = newData.market as 'SH' | 'SZ'
    queryParams.value.category = newData.category
  }
}, { immediate: true })

// 处理股票选择
const handleStockSelect = (item: any) => {
  if (item && item.symbol) {
    queryParams.value.symbol = item.symbol
    // 如果选择的股票有市场信息，自动更新市场
    if (item.market && (item.market === 'SH' || item.market === 'SZ')) {
      queryParams.value.market = item.market
    }
  }
}

// 处理市场变化
const handleMarketChange = (market: 'SH' | 'SZ') => {
  queryParams.value.market = market
  // 市场变化时，不清除股票代码，但用户可以根据新市场重新搜索
}

const qualityLevelClass = computed(() => {
  if (!props.data) return ''
  const level = props.data.overall_quality.level
  if (level === 'excellent') return 'quality-excellent'
  if (level === 'good') return 'quality-good'
  if (level === 'fair') return 'quality-fair'
  if (level === 'poor') return 'quality-poor'
  return 'quality-unknown'
})

const quoteFieldsData = computed(() => {
  if (!props.data) return []
  return Object.entries(props.data.quote_quality.fields_quality).map(([field, quality]) => ({
    field,
    value: quality.value,
    has_null: quality.has_null,
    null_count: quality.null_info.null_count,
    null_percentage: quality.null_info.null_percentage
  }))
})

const barsFieldsData = computed(() => {
  if (!props.data) return []
  return Object.entries(props.data.bars_quality.fields_quality).map(([field, quality]) => ({
    field,
    data_count: quality.data_count,
    null_count: quality.null_count,
    null_percentage: quality.null_percentage,
    has_nulls: quality.has_nulls,
    statistics: quality.statistics
  }))
})

const handleQuery = () => {
  // 清除之前的错误
  localError.value = ''
  
  if (!queryParams.value.symbol || !queryParams.value.symbol.trim()) {
    ElMessage.warning('请输入或选择证券代码')
    return
  }
  if (!queryParams.value.market) {
    ElMessage.warning('请选择市场')
    return
  }
  if (!queryParams.value.category) {
    ElMessage.warning('请选择数据类型')
    return
  }
  if (!queryParams.value.limit || queryParams.value.limit < 1) {
    ElMessage.warning('请输入有效的数量')
    return
  }
  emit('query', {
    symbol: queryParams.value.symbol.trim(),
    market: queryParams.value.market,
    category: queryParams.value.category,
    limit: queryParams.value.limit
  })
}

const handleRefresh = () => {
  if (props.data) {
    handleQuery()
  } else {
    emit('refresh')
  }
}

const formatTime = (timeStr: string) => {
  if (!timeStr) return ''
  try {
    const date = new Date(timeStr)
    if (isNaN(date.getTime())) return timeStr
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch {
    return timeStr
  }
}

const formatValue = (value: any) => {
  if (value === null || value === undefined) return 'null'
  if (typeof value === 'number') {
    return value.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
  }
  if (typeof value === 'string' && value.includes('T')) {
    return formatTime(value)
  }
  return String(value)
}

const formatNumber = (num: number) => {
  if (num === null || num === undefined || isNaN(num)) return '-'
  return num.toLocaleString('zh-CN', { maximumFractionDigits: 4 })
}

const getLevelText = (level: string) => {
  const levelMap: Record<string, string> = {
    'excellent': '优秀',
    'good': '良好',
    'fair': '一般',
    'poor': '较差',
    'unknown': '未知'
  }
  return levelMap[level] || level
}

const getLevelTagType = (level: string) => {
  if (level === 'excellent') return 'success'
  if (level === 'good') return 'primary'
  if (level === 'fair') return 'warning'
  if (level === 'poor') return 'danger'
  return 'info'
}

const getCompletenessColor = (percentage: number) => {
  if (percentage >= 95) return '#67c23a'
  if (percentage >= 80) return '#e6a23c'
  if (percentage >= 60) return '#f56c6c'
  return '#909399'
}
</script>

<style scoped>
.data-quality-content {
  padding: 20px;
}

.query-section {
  margin-bottom: 20px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.query-form {
  margin: 0;
}

.overall-quality {
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.overall-quality.quality-excellent {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.overall-quality.quality-good {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.overall-quality.quality-fair {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.overall-quality.quality-poor {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
}

.quality-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.quality-score {
  text-align: center;
}

.score-value {
  font-size: 48px;
  font-weight: bold;
  line-height: 1;
  margin-bottom: 8px;
}

.score-label {
  font-size: 14px;
  opacity: 0.9;
}

.quality-info {
  flex: 1;
  margin-left: 20px;
}

.quality-level {
  margin-bottom: 12px;
}

.quality-breakdown {
  display: flex;
  gap: 20px;
}

.breakdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.breakdown-item .label {
  opacity: 0.9;
  font-size: 14px;
}

.breakdown-item .value {
  font-size: 18px;
  font-weight: bold;
}

.quality-issues,
.quality-recommendations {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
}

.issues-title,
.recommendations-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 8px;
  opacity: 0.9;
}

.issues-list,
.recommendations-list {
  margin: 0;
  padding-left: 20px;
  opacity: 0.9;
}

.issues-list li,
.recommendations-list li {
  margin-bottom: 4px;
  font-size: 14px;
}

.quality-section {
  margin-bottom: 24px;
  padding: 20px;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.section-header h3 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.quality-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.metric-card {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.metric-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.metric-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.fields-quality {
  margin-top: 20px;
}

.fields-quality h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #303133;
}

.null-value {
  color: #f56c6c;
  font-weight: bold;
}

.statistics-info {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-label {
  color: #909399;
  font-size: 12px;
}

.stat-value {
  color: #303133;
  font-size: 12px;
  font-weight: 500;
}

.suggestions {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.suggestions h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #606266;
}

.suggestions ul {
  margin: 0;
  padding-left: 20px;
  color: #606266;
}

.suggestions li {
  margin-bottom: 4px;
  font-size: 14px;
}

.timestamp-info {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  text-align: center;
  color: #909399;
  font-size: 14px;
}

.empty-state {
  padding: 40px;
  text-align: center;
}
</style>

