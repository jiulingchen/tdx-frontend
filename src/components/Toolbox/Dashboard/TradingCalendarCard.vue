<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><Calendar /></el-icon>
        <div class="header-text">
          <span class="header-title">交易日历</span>
          <span class="header-subtitle">{{ calendarData ? `${calendarData.year}年交易日历统计` : '交易日历详情' }}</span>
        </div>
      </div>
      <div class="header-right">
        <el-date-picker
          :model-value="selectedYear"
          type="year"
          placeholder="选择年份"
          format="YYYY"
          value-format="YYYY"
          @change="handleYearChange"
          style="width: 120px"
        />
      </div>
    </div>
    
    <!-- 新格式：按月统计展示 -->
    <div v-if="calendarData" class="trading-calendar-content">
      <!-- 年度统计概览 -->
      <div class="calendar-overview" style="padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; margin-bottom: 20px; color: white;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-size: 24px; font-weight: bold; margin-bottom: 8px;">{{ calendarData.year }}年</div>
            <div style="font-size: 14px; opacity: 0.9;">年度交易日统计</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 36px; font-weight: bold; margin-bottom: 4px;">{{ calendarData.total_trading_days }}</div>
            <div style="font-size: 14px; opacity: 0.9;">总交易日</div>
          </div>
        </div>
      </div>
      
      <!-- 月度统计表格 -->
      <el-table :data="calendarData.months" style="width: 100%" size="small" max-height="500">
        <el-table-column prop="month" label="月份" width="80" align="center">
          <template #default="scope">
            <el-tag type="primary">{{ scope.row.month }}月</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="month_name" label="月份名称" width="120" align="center"></el-table-column>
        <el-table-column prop="trading_days" label="交易日" width="120" align="center" sortable>
          <template #default="scope">
            <span style="color: #67c23a; font-weight: bold; font-size: 16px;">{{ scope.row.trading_days }}</span>
            <span style="color: #909399; font-size: 12px; margin-left: 4px;">天</span>
          </template>
        </el-table-column>
        <el-table-column prop="weekends" label="周末" width="120" align="center" sortable>
          <template #default="scope">
            <span style="color: #409eff; font-weight: bold;">{{ scope.row.weekends }}</span>
            <span style="color: #909399; font-size: 12px; margin-left: 4px;">天</span>
          </template>
        </el-table-column>
        <el-table-column prop="holidays" label="节假日" width="120" align="center" sortable>
          <template #default="scope">
            <span style="color: #e6a23c; font-weight: bold;">{{ scope.row.holidays }}</span>
            <span style="color: #909399; font-size: 12px; margin-left: 4px;">天</span>
          </template>
        </el-table-column>
        <el-table-column label="总天数" width="120" align="center">
          <template #default="scope">
            <span style="font-weight: bold;">{{ scope.row.trading_days + scope.row.weekends + scope.row.holidays }}</span>
            <span style="color: #909399; font-size: 12px; margin-left: 4px;">天</span>
          </template>
        </el-table-column>
        <el-table-column label="交易日占比" width="150" align="center">
          <template #default="scope">
            <el-progress 
              :percentage="Math.round((scope.row.trading_days / (scope.row.trading_days + scope.row.weekends + scope.row.holidays)) * 100)"
              :color="getProgressColor(Math.round((scope.row.trading_days / (scope.row.trading_days + scope.row.weekends + scope.row.holidays)) * 100))"
              :stroke-width="12"
            />
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 月度统计卡片 -->
      <div class="month-cards" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-top: 20px;">
        <div 
          v-for="month in calendarData.months" 
          :key="month.month"
          class="month-card"
          style="padding: 16px; background: white; border: 1px solid #e4e7ed; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"
        >
          <div style="font-size: 18px; font-weight: bold; margin-bottom: 12px; color: #303133;">{{ month.month_name }}</div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="color: #909399; font-size: 14px;">交易日</span>
              <span style="color: #67c23a; font-weight: bold; font-size: 16px;">{{ month.trading_days }}天</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="color: #909399; font-size: 14px;">周末</span>
              <span style="color: #409eff; font-weight: bold; font-size: 16px;">{{ month.weekends }}天</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="color: #909399; font-size: 14px;">节假日</span>
              <span style="color: #e6a23c; font-weight: bold; font-size: 16px;">{{ month.holidays }}天</span>
            </div>
            <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e4e7ed;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="color: #606266; font-size: 14px; font-weight: bold;">总计</span>
                <span style="color: #303133; font-weight: bold; font-size: 16px;">{{ month.trading_days + month.weekends + month.holidays }}天</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 旧格式：日期列表展示 -->
    <div v-else>
      <el-table :data="tradingDays" style="width: 100%" size="small" max-height="400">
        <el-table-column prop="date" label="日期" width="150" sortable>
          <template #default="scope">
            {{ formatDate(scope.row.date) }}
          </template>
        </el-table-column>
        <el-table-column prop="market" label="市场" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.market === 'SH' ? 'success' : 'warning'">
              {{ scope.row.market === 'SH' ? '上海' : scope.row.market === 'SZ' ? '深圳' : scope.row.market }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isTradingDay" label="交易日" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.isTradingDay ? 'success' : 'info'">
              {{ scope.row.isTradingDay ? '交易日' : '非交易日' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="weekday" label="星期" width="100">
          <template #default="scope">
            {{ getWeekday(scope.row.date) }}
          </template>
        </el-table-column>
      </el-table>
      <div class="calendar-summary" style="padding: 10px; background: #f5f7fa; border-top: 1px solid #e4e7ed;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span>统计信息：</span>
          <div style="display: flex; gap: 20px;">
            <span>总天数: <strong>{{ tradingDays.length }}</strong></span>
            <span>交易日: <strong style="color: #67c23a">{{ tradingDayCount }}</strong></span>
            <span>非交易日: <strong style="color: #909399">{{ nonTradingDayCount }}</strong></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Calendar } from '@element-plus/icons-vue'
import type { TradingCalendarData, TradingDay } from '@/modules/toolbox'

const props = defineProps<{
  calendarData: TradingCalendarData | null
  tradingDays: TradingDay[]
  selectedYear: string
}>()

const emit = defineEmits<{
  'update:selectedYear': [value: string]
  'year-change': [year: number]
}>()

// 计算交易日和非交易日数量
const tradingDayCount = computed(() => {
  return props.tradingDays.filter(item => item.isTradingDay).length
})

const nonTradingDayCount = computed(() => {
  return props.tradingDays.filter(item => !item.isTradingDay).length
})

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('zh-CN', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit' 
  })
}

// 获取星期
const getWeekday = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return ''
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return weekdays[date.getDay()]
}

// 获取进度条颜色
const getProgressColor = (percentage: number) => {
  if (percentage >= 70) return '#67c23a'
  if (percentage >= 50) return '#e6a23c'
  return '#f56c6c'
}

// 处理年份变化
const handleYearChange = (year: string) => {
  if (year) {
    emit('update:selectedYear', year)
    const yearNum = parseInt(year)
    emit('year-change', yearNum)
  }
}
</script>

