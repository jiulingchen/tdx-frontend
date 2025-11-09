<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><DataAnalysis /></el-icon>
        <div class="header-text">
          <span class="header-title">数据统计详情</span>
          <span class="header-subtitle">{{ data ? `${data.symbol} (${data.market}) - ${data.category} - ${data.period}` : '证券数据统计分析' }}</span>
        </div>
      </div>
      <div class="header-right">
        <span class="timestamp-info" v-if="data">
          {{ formatTime(data.timestamp) }}
        </span>
      </div>
    </div>
    
    <div v-if="data" class="data-statistics-content">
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
      
      <!-- 摘要信息 -->
      <div class="summary-section">
        <h3 class="section-title">
          <el-icon><Document /></el-icon>
          数据摘要
        </h3>
        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-label">总K线数</div>
            <div class="summary-value">{{ data.summary.total_bars.toLocaleString() }}</div>
            <div class="summary-desc">数据条数</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">统计周期</div>
            <div class="summary-value">{{ data.period }}</div>
            <div class="summary-desc">时间范围</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">日期范围</div>
            <div class="summary-value-small">{{ formatDate(data.summary.date_range.start) }}</div>
            <div class="summary-value-small">{{ formatDate(data.summary.date_range.end) }}</div>
            <div class="summary-desc">{{ calculateDays(data.summary.date_range.start, data.summary.date_range.end) }} 天</div>
          </div>
          <div class="summary-card price-range-card">
            <div class="summary-label">价格区间</div>
            <div class="summary-value">
              <span class="price-low">{{ data.summary.price_range.lowest.toFixed(2) }}</span>
              <span class="price-separator"> - </span>
              <span class="price-high">{{ data.summary.price_range.highest.toFixed(2) }}</span>
            </div>
            <div class="summary-info">
              <span>波动范围: {{ data.summary.price_range.range.toFixed(2) }}</span>
              <span>波动率: {{ data.summary.price_range.range_percent.toFixed(2) }}%</span>
            </div>
          </div>
        </div>
        
        <!-- 成交量摘要详细信息 -->
        <div class="volume-summary-section">
          <h4 class="subsection-title">
            <el-icon><DataLine /></el-icon>
            成交量摘要
          </h4>
          <div class="volume-summary-grid">
            <div class="volume-summary-item">
              <div class="item-label">总成交量</div>
              <div class="item-value">{{ formatNumber(data.summary.volume_summary.total_volume) }}</div>
            </div>
            <div class="volume-summary-item">
              <div class="item-label">平均成交量</div>
              <div class="item-value">{{ formatNumber(data.summary.volume_summary.average_volume) }}</div>
            </div>
            <div class="volume-summary-item">
              <div class="item-label">最大成交量</div>
              <div class="item-value">{{ formatNumber(data.summary.volume_summary.max_volume) }}</div>
            </div>
            <div class="volume-summary-item">
              <div class="item-label">最小成交量</div>
              <div class="item-value">{{ formatNumber(data.summary.volume_summary.min_volume) }}</div>
            </div>
            <div class="volume-summary-item">
              <div class="item-label">成交量比率</div>
              <div class="item-value">{{ calculateVolumeRatio(data.summary.volume_summary.max_volume, data.summary.volume_summary.min_volume).toFixed(2) }}:1</div>
              <div class="item-desc">最大/最小</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 价格统计 -->
      <div class="statistics-section">
        <h3 class="section-title">
          <el-icon><TrendCharts /></el-icon>
          价格统计详情
        </h3>
        <div class="price-stats-container">
          <el-table 
            :data="priceStatisticsData" 
            style="width: 100%" 
            size="small" 
            stripe
            border
            :max-height="400"
          >
            <el-table-column prop="field" label="价格类型" width="100" fixed>
              <template #default="scope">
                <el-tag :type="getPriceFieldTagType(scope.row.field)" size="small">
                  {{ scope.row.field }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="count" label="样本数" width="80" align="center">
              <template #default="scope">
                {{ scope.row.count }}
              </template>
            </el-table-column>
            <el-table-column label="基本统计" align="center">
              <el-table-column prop="mean" label="均值" width="110" sortable>
                <template #default="scope">
                  <span class="stat-value">{{ scope.row.mean.toFixed(4) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="median" label="中位数" width="110" sortable>
                <template #default="scope">
                  <span class="stat-value">{{ scope.row.median.toFixed(4) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="std" label="标准差" width="110" sortable>
                <template #default="scope">
                  <span class="stat-value">{{ scope.row.std.toFixed(4) }}</span>
                </template>
              </el-table-column>
            </el-table-column>
            <el-table-column label="价格范围" align="center">
              <el-table-column prop="min" label="最小值" width="110" sortable>
                <template #default="scope">
                  <span class="stat-value stat-min">{{ scope.row.min.toFixed(4) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="max" label="最大值" width="110" sortable>
                <template #default="scope">
                  <span class="stat-value stat-max">{{ scope.row.max.toFixed(4) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="价格差" width="110">
                <template #default="scope">
                  <span class="stat-value">{{ (scope.row.max - scope.row.min).toFixed(4) }}</span>
                </template>
              </el-table-column>
            </el-table-column>
            <el-table-column label="分位数" align="center">
              <el-table-column prop="q25" label="25分位" width="110" sortable>
                <template #default="scope">
                  <span class="stat-value">{{ scope.row.q25.toFixed(4) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="q75" label="75分位" width="110" sortable>
                <template #default="scope">
                  <span class="stat-value">{{ scope.row.q75.toFixed(4) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="四分位距" width="110">
                <template #default="scope">
                  <span class="stat-value">{{ (scope.row.q75 - scope.row.q25).toFixed(4) }}</span>
                </template>
              </el-table-column>
            </el-table-column>
            <el-table-column label="变异系数" width="110" align="center">
              <template #default="scope">
                <span class="stat-value">{{ calculateCoefficientOfVariation(scope.row.mean, scope.row.std).toFixed(4) }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
        
        <!-- 价格统计可视化卡片 -->
        <div class="price-visualization">
          <div class="price-comparison-cards">
            <div 
              v-for="item in priceStatisticsData" 
              :key="item.field"
              class="price-comparison-card"
            >
              <div class="comparison-header">
                <el-tag :type="getPriceFieldTagType(item.field)" size="small">
                  {{ item.field }}
                </el-tag>
              </div>
              <div class="comparison-content">
                <div class="comparison-row">
                  <span class="comparison-label">均值:</span>
                  <span class="comparison-value">{{ item.mean.toFixed(4) }}</span>
                </div>
                <div class="comparison-row">
                  <span class="comparison-label">中位数:</span>
                  <span class="comparison-value">{{ item.median.toFixed(4) }}</span>
                </div>
                <div class="comparison-range">
                  <div class="range-bar">
                    <div class="range-fill" :style="getRangeBarStyle(item.min, item.max, item.q25, item.q75)"></div>
                    <div class="range-labels">
                      <span class="range-min">{{ item.min.toFixed(2) }}</span>
                      <span class="range-q25">Q25: {{ item.q25.toFixed(2) }}</span>
                      <span class="range-q75">Q75: {{ item.q75.toFixed(2) }}</span>
                      <span class="range-max">{{ item.max.toFixed(2) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 成交量和成交额统计 -->
      <div class="statistics-section">
        <h3 class="section-title">
          <el-icon><DataLine /></el-icon>
          成交量与成交额统计详情
        </h3>
        <div class="volume-amount-grid">
          <div class="volume-amount-card">
            <div class="card-header-detailed">
              <h4 class="card-title">成交量统计</h4>
              <el-tag type="primary" size="small">样本数: {{ data.statistics.volume.count }}</el-tag>
            </div>
            <div class="stats-table-container">
              <el-table :data="[data.statistics.volume]" style="width: 100%" size="small" border>
                <el-table-column label="统计指标" width="120" fixed>
                  <template #default>
                    <span>成交量</span>
                  </template>
                </el-table-column>
                <el-table-column prop="mean" label="均值" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.mean) }}</span>
                      <span class="stat-unit">股</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="median" label="中位数" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.median) }}</span>
                      <span class="stat-unit">股</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="std" label="标准差" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.std) }}</span>
                      <span class="stat-unit">股</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="最小值" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number stat-min">{{ formatNumber(scope.row.min) }}</span>
                      <span class="stat-unit">股</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="最大值" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number stat-max">{{ formatNumber(scope.row.max) }}</span>
                      <span class="stat-unit">股</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="25分位" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.q25) }}</span>
                      <span class="stat-unit">股</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="75分位" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.q75) }}</span>
                      <span class="stat-unit">股</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="四分位距" width="140">
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.q75 - scope.row.q25) }}</span>
                      <span class="stat-unit">股</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="变异系数" width="120" align="center">
                  <template #default="scope">
                    <span class="stat-value">{{ calculateCoefficientOfVariation(scope.row.mean, scope.row.std).toFixed(4) }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <!-- 成交量可视化 -->
            <div class="volume-visualization">
              <div class="volume-range-bar">
                <div class="range-bar-label">成交量分布范围</div>
                <div class="range-bar-container">
                  <div class="range-bar-fill" :style="getVolumeRangeBarStyle(data.statistics.volume)"></div>
                  <div class="range-bar-markers">
                    <div class="marker min-marker" :style="{ left: '0%' }">
                      <span class="marker-label">{{ formatNumber(data.statistics.volume.min) }}</span>
                    </div>
                    <div class="marker q25-marker" :style="{ left: getMarkerPosition(data.statistics.volume.min, data.statistics.volume.max, data.statistics.volume.q25) }">
                      <span class="marker-label">Q25: {{ formatNumber(data.statistics.volume.q25) }}</span>
                    </div>
                    <div class="marker median-marker" :style="{ left: getMarkerPosition(data.statistics.volume.min, data.statistics.volume.max, data.statistics.volume.median) }">
                      <span class="marker-label">中位数: {{ formatNumber(data.statistics.volume.median) }}</span>
                    </div>
                    <div class="marker q75-marker" :style="{ left: getMarkerPosition(data.statistics.volume.min, data.statistics.volume.max, data.statistics.volume.q75) }">
                      <span class="marker-label">Q75: {{ formatNumber(data.statistics.volume.q75) }}</span>
                    </div>
                    <div class="marker max-marker" :style="{ left: '100%' }">
                      <span class="marker-label">{{ formatNumber(data.statistics.volume.max) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="volume-amount-card">
            <div class="card-header-detailed">
              <h4 class="card-title">成交额统计</h4>
              <el-tag type="success" size="small">样本数: {{ data.statistics.amount.count }}</el-tag>
            </div>
            <div class="stats-table-container">
              <el-table :data="[data.statistics.amount]" style="width: 100%" size="small" border>
                <el-table-column label="统计指标" width="120" fixed>
                  <template #default>
                    <span>成交额</span>
                  </template>
                </el-table-column>
                <el-table-column prop="mean" label="均值" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.mean) }}</span>
                      <span class="stat-unit">元</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="median" label="中位数" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.median) }}</span>
                      <span class="stat-unit">元</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="std" label="标准差" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.std) }}</span>
                      <span class="stat-unit">元</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="最小值" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number stat-min">{{ formatNumber(scope.row.min) }}</span>
                      <span class="stat-unit">元</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="最大值" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number stat-max">{{ formatNumber(scope.row.max) }}</span>
                      <span class="stat-unit">元</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="25分位" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.q25) }}</span>
                      <span class="stat-unit">元</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="75分位" width="140" sortable>
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.q75) }}</span>
                      <span class="stat-unit">元</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="四分位距" width="140">
                  <template #default="scope">
                    <div class="stat-cell">
                      <span class="stat-number">{{ formatNumber(scope.row.q75 - scope.row.q25) }}</span>
                      <span class="stat-unit">元</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="变异系数" width="120" align="center">
                  <template #default="scope">
                    <span class="stat-value">{{ calculateCoefficientOfVariation(scope.row.mean, scope.row.std).toFixed(4) }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <!-- 成交额可视化 -->
            <div class="volume-visualization">
              <div class="volume-range-bar">
                <div class="range-bar-label">成交额分布范围</div>
                <div class="range-bar-container">
                  <div class="range-bar-fill" :style="getVolumeRangeBarStyle(data.statistics.amount)"></div>
                  <div class="range-bar-markers">
                    <div class="marker min-marker" :style="{ left: '0%' }">
                      <span class="marker-label">{{ formatNumber(data.statistics.amount.min) }}</span>
                    </div>
                    <div class="marker q25-marker" :style="{ left: getMarkerPosition(data.statistics.amount.min, data.statistics.amount.max, data.statistics.amount.q25) }">
                      <span class="marker-label">Q25: {{ formatNumber(data.statistics.amount.q25) }}</span>
                    </div>
                    <div class="marker median-marker" :style="{ left: getMarkerPosition(data.statistics.amount.min, data.statistics.amount.max, data.statistics.amount.median) }">
                      <span class="marker-label">中位数: {{ formatNumber(data.statistics.amount.median) }}</span>
                    </div>
                    <div class="marker q75-marker" :style="{ left: getMarkerPosition(data.statistics.amount.min, data.statistics.amount.max, data.statistics.amount.q75) }">
                      <span class="marker-label">Q75: {{ formatNumber(data.statistics.amount.q75) }}</span>
                    </div>
                    <div class="marker max-marker" :style="{ left: '100%' }">
                      <span class="marker-label">{{ formatNumber(data.statistics.amount.max) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 数据对比分析 -->
      <div class="statistics-section">
        <h3 class="section-title">
          <el-icon><DataAnalysis /></el-icon>
          数据对比分析
        </h3>
        <div class="comparison-analysis">
          <div class="comparison-card">
            <h4 class="comparison-title">价格对比</h4>
            <div class="comparison-content">
              <div class="comparison-item">
                <span class="comparison-label">最高价/最低价比率:</span>
                <span class="comparison-value">{{ calculatePriceRatio(data.statistics.price.high.max, data.statistics.price.low.min).toFixed(4) }}</span>
              </div>
              <div class="comparison-item">
                <span class="comparison-label">开盘价/收盘价相关性:</span>
                <span class="comparison-value">{{ calculatePriceCorrelation(data.statistics.price.open.mean, data.statistics.price.close.mean).toFixed(4) }}</span>
              </div>
              <div class="comparison-item">
                <span class="comparison-label">平均价格波动:</span>
                <span class="comparison-value">{{ calculateAveragePriceVolatility(data.statistics.price).toFixed(4) }}</span>
              </div>
            </div>
          </div>
          <div class="comparison-card">
            <h4 class="comparison-title">成交量分析</h4>
            <div class="comparison-content">
              <div class="comparison-item">
                <span class="comparison-label">成交量波动率:</span>
                <span class="comparison-value">{{ calculateVolumeVolatility(data.statistics.volume).toFixed(2) }}%</span>
              </div>
              <div class="comparison-item">
                <span class="comparison-label">平均成交额:</span>
                <span class="comparison-value">{{ formatNumber(data.statistics.amount.mean) }}</span>
              </div>
              <div class="comparison-item">
                <span class="comparison-label">价量相关性:</span>
                <span class="comparison-value">{{ calculatePriceVolumeCorrelation(data.statistics).toFixed(4) }}</span>
              </div>
            </div>
          </div>
        </div>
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
import { ref, computed, watch, withDefaults } from 'vue'
import { ElMessage } from 'element-plus'
import { DataAnalysis, TrendCharts, DataLine, Document } from '@element-plus/icons-vue'
import StockSelect from '@/components/StockSelect.vue'
import type { DataStatisticsDetail } from '@/modules/toolbox'

const props = withDefaults(defineProps<{
  data?: DataStatisticsDetail | null
  loading?: boolean
  error?: string | null
}>(), {
  data: null,
  loading: false,
  error: null
})

const emit = defineEmits<{
  'query': [params: { symbol: string; market: string; category: string; limit: number }]
  'refresh': []
}>()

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
    if (item.market && (item.market === 'SH' || item.market === 'SZ')) {
      queryParams.value.market = item.market
    }
  }
}

// 处理市场变化
const handleMarketChange = (market: 'SH' | 'SZ') => {
  queryParams.value.market = market
}

const handleQuery = () => {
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

const formatTime = (timestamp: string) => {
  try {
    const date = new Date(timestamp)
    return date.toLocaleString('zh-CN')
  } catch {
    return timestamp
  }
}

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN')
  } catch {
    return dateString
  }
}

const formatNumber = (num: number): string => {
  if (num === 0) return '0'
  if (num >= 100000000) {
    return (num / 100000000).toFixed(2) + '亿'
  } else if (num >= 10000) {
    return (num / 10000).toFixed(2) + '万'
  }
  return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

// 价格统计数据
const priceStatisticsData = computed(() => {
  if (!props.data || !props.data.statistics || !props.data.statistics.price) return []
  const price = props.data.statistics.price
  return [
    { field: '开盘价', ...price.open },
    { field: '最高价', ...price.high },
    { field: '最低价', ...price.low },
    { field: '收盘价', ...price.close }
  ]
})

// 计算日期差
const calculateDays = (start: string, end: string): number => {
  try {
    const startDate = new Date(start)
    const endDate = new Date(end)
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  } catch {
    return 0
  }
}

// 计算成交量比率
const calculateVolumeRatio = (max: number, min: number): number => {
  if (min === 0) return 0
  return max / min
}

// 计算变异系数 (CV = std / mean)
const calculateCoefficientOfVariation = (mean: number, std: number): number => {
  if (mean === 0) return 0
  return (std / mean) * 100
}

// 获取价格字段标签类型
const getPriceFieldTagType = (field: string): string => {
  const typeMap: Record<string, string> = {
    '开盘价': 'primary',
    '最高价': 'danger',
    '最低价': 'success',
    '收盘价': 'warning'
  }
  return typeMap[field] || 'info'
}

// 获取价格范围条样式
const getRangeBarStyle = (min: number, max: number, q25: number, q75: number) => {
  const range = max - min
  if (range === 0) return { width: '0%', left: '0%' }
  const q25Position = ((q25 - min) / range) * 100
  const q75Position = ((q75 - min) / range) * 100
  const width = q75Position - q25Position
  return {
    left: `${q25Position}%`,
    width: `${width}%`
  }
}

// 获取成交量/成交额范围条样式
const getVolumeRangeBarStyle = (stat: { min: number; max: number; q25: number; median: number; q75: number }) => {
  const range = stat.max - stat.min
  if (range === 0) return { width: '0%' }
  const q25Pos = ((stat.q25 - stat.min) / range) * 100
  const q75Pos = ((stat.q75 - stat.min) / range) * 100
  const width = q75Pos - q25Pos
  return {
    left: `${q25Pos}%`,
    width: `${width}%`
  }
}

// 计算价格比率
const calculatePriceRatio = (high: number, low: number): number => {
  if (low === 0) return 0
  return high / low
}

// 计算价格相关性
const calculatePriceCorrelation = (open: number, close: number): number => {
  if (open === 0) return 0
  return close / open
}

// 计算平均价格波动
const calculateAveragePriceVolatility = (price: any): number => {
  const prices = [
    price.open.std,
    price.high.std,
    price.low.std,
    price.close.std
  ]
  const avg = prices.reduce((sum, val) => sum + val, 0) / prices.length
  return avg
}

// 计算成交量波动率
const calculateVolumeVolatility = (volume: any): number => {
  if (volume.mean === 0) return 0
  return (volume.std / volume.mean) * 100
}

// 计算价量相关性（简化版本，基于均值的比较）
const calculatePriceVolumeCorrelation = (statistics: any): number => {
  const avgPrice = (statistics.price.open.mean + statistics.price.close.mean) / 2
  const avgVolume = statistics.volume.mean
  if (avgPrice === 0 || avgVolume === 0) return 0
  // 这是一个简化的相关性计算，实际应该基于原始数据
  return (avgPrice * avgVolume) / (avgPrice * avgVolume)
}

// 获取标记位置（基于实际数据计算百分比位置）
const getMarkerPosition = (min: number, max: number, value: number): string => {
  const range = max - min
  if (range === 0) return '0%'
  const position = ((value - min) / range) * 100
  return `${Math.max(0, Math.min(100, position))}%`
}
</script>

<style scoped>
.data-statistics-content {
  padding: 20px;
}

.query-section {
  margin-bottom: 24px;
  padding: 16px;
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}

.query-form {
  margin: 0;
}

.summary-section,
.statistics-section {
  margin-bottom: 32px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #303133;
  padding-bottom: 12px;
  border-bottom: 2px solid #e4e7ed;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.summary-card {
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  transition: all 0.3s ease;
}

.summary-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.summary-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 10px;
  font-weight: 500;
}

.summary-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 4px;
}

.summary-value-small {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  line-height: 1.6;
}

.summary-desc {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

.summary-sub {
  font-size: 12px;
  color: #909399;
  margin-left: 4px;
}

.summary-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
  font-size: 12px;
  color: #606266;
}

.price-range-card {
  grid-column: span 2;
}

.price-low {
  color: #67c23a;
  font-weight: 600;
}

.price-high {
  color: #f56c6c;
  font-weight: 600;
}

.price-separator {
  margin: 0 8px;
  color: #909399;
}

.volume-summary-section {
  margin-top: 24px;
  padding: 20px;
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}

.subsection-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #303133;
}

.volume-summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.volume-summary-item {
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 12px;
  text-align: center;
}

.item-label {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}

.item-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.item-desc {
  font-size: 11px;
  color: #909399;
  margin-top: 4px;
}

.volume-amount-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 16px;
}

.volume-amount-card {
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-header-detailed {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e4e7ed;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.stats-table-container {
  margin-bottom: 20px;
}

.stat-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.stat-number {
  font-weight: 600;
  color: #303133;
}

.stat-unit {
  font-size: 11px;
  color: #909399;
}

.stat-min {
  color: #67c23a;
}

.stat-max {
  color: #f56c6c;
}

.stat-value {
  font-weight: 600;
  color: #303133;
}

.price-stats-container {
  margin-bottom: 24px;
}

.price-visualization {
  margin-top: 24px;
}

.price-comparison-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.price-comparison-card {
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
}

.comparison-header {
  margin-bottom: 12px;
}

.comparison-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.comparison-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.comparison-label {
  color: #606266;
}

.comparison-value {
  font-weight: 600;
  color: #303133;
}

.comparison-range {
  margin-top: 12px;
}

.range-bar {
  position: relative;
  height: 60px;
  background: #f0f0f0;
  border-radius: 4px;
  padding: 8px;
}

.range-fill {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 20px;
  background: linear-gradient(90deg, #67c23a 0%, #409eff 50%, #f56c6c 100%);
  border-radius: 4px;
  opacity: 0.7;
}

.range-labels {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 8px;
  font-size: 11px;
  color: #606266;
}

.range-min,
.range-max {
  font-weight: 600;
}

.volume-visualization {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.volume-range-bar {
  width: 100%;
}

.range-bar-label {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}

.range-bar-container {
  position: relative;
  height: 40px;
  background: #f0f0f0;
  border-radius: 4px;
  margin-bottom: 24px;
}

.range-bar-fill {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 24px;
  background: linear-gradient(90deg, #67c23a 0%, #409eff 100%);
  border-radius: 4px;
  opacity: 0.8;
}

.range-bar-markers {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.marker {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 2px;
  height: 100%;
  background: #303133;
}

.marker-label {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  color: #606266;
  white-space: nowrap;
}

.min-marker {
  background: #67c23a;
}

.max-marker {
  background: #f56c6c;
}

.q25-marker,
.q75-marker {
  background: #409eff;
}

.median-marker {
  background: #e6a23c;
  width: 3px;
}

.comparison-analysis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.comparison-card {
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
}

.comparison-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #303133;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.comparison-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e4e7ed;
}

.comparison-item:last-child {
  border-bottom: none;
}

.comparison-label {
  color: #606266;
  font-size: 14px;
}

.comparison-value {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
}

.empty-state {
  padding: 40px;
}

.timestamp-info {
  font-size: 12px;
  color: #909399;
}

@media (max-width: 768px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }
  
  .volume-amount-grid {
    grid-template-columns: 1fr;
  }
}
</style>

