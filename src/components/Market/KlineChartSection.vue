<template>
  <el-card class="kline-chart-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          <span class="header-title">K线图</span>
        </div>
        <div class="kline-controls" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <!-- 周期Tabs已移至卡片内容顶部，移除下拉框选择 -->
           <!-- 复权选项与手动按钮已隐藏，自动在Tab或获取报价后加载 -->
        </div>
      </div>
    </template>

    <!-- 周期 Tabs -->
    <el-tabs v-model="localKCategory" type="card" class="kline-tabs" @tab-change="onCategoryChange">
      <el-tab-pane label="1分" name="1m" />
      <el-tab-pane label="5分" name="5m" />
      <el-tab-pane label="15分" name="15m" />
      <el-tab-pane label="30分" name="30m" />
      <el-tab-pane label="60分" name="60m" />
      <el-tab-pane label="日K" name="day" />
      <el-tab-pane label="周K" name="week" />
      <el-tab-pane label="月K" name="month" />
    </el-tabs>

    <div class="legend-inline" v-if="symbol">
      <el-tag type="info" effect="plain">{{ symbol }}({{ name }}) · {{ localKCategory }}</el-tag>
      <div class="legend-badges">
        <span class="l-badge ma5">MA5</span>
        <span class="l-badge ma10">MA10</span>
        <span class="l-badge ma20">MA20</span>
        <span class="l-badge ma60">MA60</span>
        <span class="l-badge ema20">EMA20</span>
        <span class="l-badge boll">BOLL</span>
        <span class="l-badge macd">MACD</span>
        <span class="l-badge rsi">RSI</span>
      </div>
      <div class="indicator-controls">
        <!-- 添加主图均值线显示控制开关 -->
        <el-switch 
          v-model="localShowMainMA" 
          @change="onMainMAChange"
          active-text="主图MA" 
          size="small"
        />
      </div>
      <el-dropdown trigger="click" @command="handleIndicatorCommand">
        <el-button size="small" type="primary" plain>指标开关/参数</el-button>
        <template #dropdown>
          <el-dropdown-menu class="ind-menu">
            <div class="ind-section">
              <div class="ind-row"><el-switch v-model="localInd.ma.enabled" @change="onIndChange" /> <span>MA</span></div>
              <div class="ind-row">
                <span>周期</span>
                <el-input-number v-model="localInd.ma.p1" :min="2" :max="120" size="small" @change="onIndChange" />
                <el-input-number v-model="localInd.ma.p2" :min="2" :max="120" size="small" @change="onIndChange" />
                <el-input-number v-model="localInd.ma.p3" :min="2" :max="120" size="small" @change="onIndChange" />
              </div>
            </div>
            <el-dropdown-item divided disabled></el-dropdown-item>
            <div class="ind-section">
              <div class="ind-row"><el-switch v-model="localInd.ema.enabled" @change="onIndChange" /> <span>EMA</span></div>
              <div class="ind-row">
                <span>周期</span>
                <el-input-number v-model="localInd.ema.p" :min="2" :max="240" size="small" @change="onIndChange" />
              </div>
            </div>
            <el-dropdown-item divided disabled></el-dropdown-item>
            <div class="ind-section">
              <div class="ind-row"><el-switch v-model="localInd.boll.enabled" @change="onIndChange" /> <span>BOLL</span></div>
              <div class="ind-row">
                <span>周期/K</span>
                <el-input-number v-model="localInd.boll.p" :min="5" :max="120" size="small" @change="onIndChange" />
                <el-input-number v-model="localInd.boll.k" :min="1" :max="4" :step="0.5" size="small" @change="onIndChange" />
              </div>
            </div>
            <el-dropdown-item divided disabled></el-dropdown-item>
            <div class="ind-section">
              <div class="ind-row"><el-switch v-model="localInd.macd.enabled" @change="onIndChange" /> <span>MACD</span></div>
              <div class="ind-row">
                <span>快/慢/信号</span>
                <el-input-number v-model="localInd.macd.fast" :min="2" :max="60" size="small" @change="onIndChange" />
                <el-input-number v-model="localInd.macd.slow" :min="5" :max="120" size="small" @change="onIndChange" />
                <el-input-number v-model="localInd.macd.signal" :min="2" :max="60" size="small" @change="onIndChange" />
              </div>
            </div>
            <el-dropdown-item divided disabled></el-dropdown-item>
            <div class="ind-section">
              <div class="ind-row"><el-switch v-model="localInd.rsi.enabled" @change="onIndChange" /> <span>RSI</span></div>
              <div class="ind-row">
                <span>周期</span>
                <el-input-number v-model="localInd.rsi.p" :min="2" :max="60" size="small" @change="onIndChange" />
              </div>
            </div>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <div ref="klineRef" class="kline-chart"></div>
  </el-card>
</template>

<script setup lang="ts">
import { 
  TrendCharts
} from '@element-plus/icons-vue'
import { useKlineChartSection } from './KlineChartSection'
import './KlineChartSection.css'

interface Props {
  symbol?: string
  name?: string
  kCategory?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'
  kAdjust?: 'none' | 'qfq' | 'hfq'
  ind?: any
  bars?: any[]
  isDark?: boolean
  // 添加主图均值线显示控制属性
  showMainMA?: boolean
}

interface Emits {
  (e: 'update:kCategory', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void
  (e: 'update:ind', value: any): void
  (e: 'fetch-kline', symbol: string, market: string, category: string, adjust: string): void
  // 添加主图均值线显示控制事件
  (e: 'update:showMainMA', value: boolean): void
}

const props = withDefaults(defineProps<Props>(), {
  symbol: '',
  name: '',
  kCategory: 'day',
  kAdjust: 'none',
  bars: () => [],
  isDark: false,
  // 默认显示主图均值线
  showMainMA: true
})

const emit = defineEmits<Emits>()

// 使用组合式函数
const {
  localKCategory,
  localInd,
  localShowMainMA,
  klineRef,
  onCategoryChange,
  onMainMAChange,
  onIndChange,
  handleIndicatorCommand,
  renderKline
} = useKlineChartSection(props, emit)
</script>

<style scoped>
/* K线图卡片 */
.kline-chart-card {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: #ffffff; /* 使用纯色背景 */
  position: relative;
  overflow: hidden;
}

.kline-chart-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #409eff; /* 使用纯色 */
  border-radius: 18px 18px 0 0;
}

.kline-chart-card:hover {
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0;
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 22px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.kline-tabs {
  margin-bottom: 20px;
}

.kline-tabs :deep(.el-tabs__item) {
  font-weight: 600;
  color: #606266;
  transition: all 0.3s ease;
}

.kline-tabs :deep(.el-tabs__item.is-active) {
  color: #409eff;
  font-weight: 700;
}

.kline-tabs :deep(.el-tabs__active-bar) {
  background-color: #409eff;
}

.kline-tabs :deep(.el-tabs__nav-wrap::after) {
  background-color: rgba(228, 231, 237, 0.8);
}

.legend-inline {
  display: flex; 
  gap: 16px; 
  align-items: center; 
  flex-wrap: wrap;
  padding: 16px 20px;
  background: rgba(245, 247, 250, 0.85);
  border-radius: 12px;
  margin-bottom: 20px;
  border: 1px solid rgba(228, 231, 237, 0.6);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.legend-badges { 
  display: flex; 
  gap: 8px; 
  flex-wrap: wrap; 
}

.l-badge { 
  font-size: 12px; 
  padding: 4px 10px; 
  border-radius: 16px; 
  background: rgba(255, 255, 255, 0.9);
  color: #606266; 
  border: 1px solid rgba(228, 231, 237, 0.8); 
  font-weight: 600;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.l-badge:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.l-badge.ma5 { 
  border-color: #409eff; 
  color: #409eff; 
  background: rgba(64, 158, 255, 0.1);
}

.l-badge.ma10 { 
  border-color: #67c23a; 
  color: #67c23a; 
  background: rgba(103, 194, 58, 0.1);
}

.l-badge.ma20 { 
  border-color: #e6a23c; 
  color: #e6a23c; 
  background: rgba(230, 162, 60, 0.1);
}

.l-badge.ma60 { 
  border-color: #f56c6c; 
  color: #f56c6c; 
  background: rgba(245, 108, 108, 0.1);
}

.l-badge.ema20 { 
  border-color: #909399; 
  color: #909399; 
  background: rgba(144, 147, 153, 0.1);
}

.l-badge.boll { 
  border-color: #8e71c7; 
  color: #8e71c7; 
  background: rgba(142, 113, 199, 0.1);
}

.l-badge.macd { 
  border-color: #f56c6c; 
  color: #f56c6c; 
  background: rgba(245, 108, 108, 0.1);
}

.l-badge.rsi { 
  border-color: #73c0de; 
  color: #73c0de; 
  background: rgba(115, 192, 222, 0.1);
}

.kline-chart {
  width: 100%;
  height: 720px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(228, 231, 237, 0.6);
}

/* 响应式高度 */
@media (max-width: 1200px) {
  .kline-chart { 
    height: 560px; 
  }
  
  .legend-inline {
    gap: 12px;
    padding: 14px 16px;
  }
  
  .l-badge {
    font-size: 11px;
    padding: 3px 8px;
  }
}

@media (max-width: 992px) {
  .kline-chart { 
    height: 480px; 
  }
  
  .header-title {
    font-size: 18px;
  }
  
  .header-icon {
    font-size: 20px;
    padding: 8px;
    width: 38px;
    height: 38px;
  }
}

@media (max-width: 768px) {
  .kline-chart { 
    height: 420px; 
  }
  
  .card-header {
    margin-bottom: 12px;
  }
  
  .kline-tabs {
    margin-bottom: 16px;
  }
  
  .legend-inline {
    gap: 10px;
    padding: 12px 14px;
  }
  
  .l-badge {
    font-size: 10px;
    padding: 2px 6px;
  }
}

@media (max-width: 576px) {
  .kline-chart { 
    height: 360px; 
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .header-icon {
    font-size: 18px;
    padding: 6px;
    width: 34px;
    height: 34px;
  }
  
  .legend-inline {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .legend-badges {
    width: 100%;
    justify-content: center;
  }
}

.ind-menu { 
  padding: 12px; 
  max-width: 420px; 
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.ind-section { 
  padding: 8px 0; 
}

.ind-row { 
  display: flex; 
  align-items: center; 
  gap: 12px; 
  flex-wrap: wrap; 
  padding: 6px 0;
}

.ind-row span {
  font-weight: 600;
  color: #606266;
  min-width: 60px;
}

/* 添加主图均值线控制样式 */
.indicator-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.indicator-controls :deep(.el-switch__label) {
  font-weight: 600;
  color: #606266;
}

.indicator-controls :deep(.el-switch.is-checked .el-switch__core) {
  border-color: #409eff;
  background-color: #409eff;
}
</style>
