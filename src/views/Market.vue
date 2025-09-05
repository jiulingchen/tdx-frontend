<template>
  <div class="market-page">
    <el-page-header @back="goBack">
      <template #content>
        <span class="page-title">股票数据</span>
      </template>
    </el-page-header>

    <div class="market-content">
      <!-- 快速查询区域 - 重新设计 -->
      <el-card class="quick-query-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <div class="header-left">
              <el-icon class="header-icon"><Search /></el-icon>
              <span class="header-title">快速查询</span>
            </div>
            <el-button size="small" type="info" plain @click="clearQuery">
              <el-icon><Refresh /></el-icon>
              清空
            </el-button>
          </div>
        </template>
        
        <div class="query-container">
          <div class="query-form">
            <div class="form-row">
              <div class="form-item">
                <label class="form-label">选择市场</label>
                <el-select 
                  v-model="queryMarket" 
                  class="market-select"
                  placeholder="选择市场"
                >
                  <el-option label="深市 (SZ)" value="SZ" />
                  <el-option label="沪市 (SH)" value="SH" />
                </el-select>
              </div>
              
              <div class="form-item">
                <label class="form-label">股票代码/名称</label>
                <StockSelect 
                  v-model="querySymbol" 
                  :market="queryMarket" 
                  placeholder="输入股票代码或名称进行搜索"
                  class="stock-select"
                />
              </div>
              
              <div class="form-item">
                <label class="form-label">&nbsp;</label>
                <el-button 
                  type="primary" 
                  size="large"
                  @click="queryQuote"
                  :loading="queryLoading"
                  :disabled="!querySymbol.trim()"
                  class="query-button"
                >
                  <el-icon><Search /></el-icon>
                  查询报价
                </el-button>
              </div>
            </div>
          </div>
          
          <!-- 快捷操作 -->
          <div class="quick-actions">
            <div class="actions-title">快捷操作</div>
            <div class="actions-list">
              <el-button size="small" @click="setQuickQuery('000001', 'SZ')" class="quick-btn">平安银行</el-button>
              <el-button size="small" @click="setQuickQuery('000002', 'SZ')" class="quick-btn">万科A</el-button>
              <el-button size="small" @click="setQuickQuery('600036', 'SH')" class="quick-btn">招商银行</el-button>
              <el-button size="small" @click="setQuickQuery('600519', 'SH')" class="quick-btn">贵州茅台</el-button>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 实时报价显示 -->
      <el-card v-if="currentQuote" class="quote-display" shadow="hover">
        <template #header>
          <div class="card-header">
            <div class="header-left">
              <el-icon class="header-icon"><TrendCharts /></el-icon>
              <span class="header-title">实时报价</span>
              <el-tag :type="currentQuote.market === 'SH' ? 'success' : 'warning'" class="market-tag">{{ currentQuote.market === 'SH' ? '沪市' : '深市' }}</el-tag>
            </div>
            <el-button size="small" type="danger" plain @click="currentQuote = null">
              <el-icon><Close /></el-icon>
              关闭
            </el-button>
          </div>
        </template>
        <RealTimeQuoteCard :symbol="currentQuote.symbol" :market="currentQuote.market" :auto-refresh-interval="5000" />
      </el-card>

      <!-- K线图展示（整合参数控件 + Tabs） -->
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
        <el-tabs v-model="kCategory" type="card" class="kline-tabs">
          <el-tab-pane label="1分" name="1m" />
          <el-tab-pane label="5分" name="5m" />
          <el-tab-pane label="15分" name="15m" />
          <el-tab-pane label="30分" name="30m" />
          <el-tab-pane label="60分" name="60m" />
          <el-tab-pane label="日K" name="day" />
          <el-tab-pane label="周K" name="week" />
          <el-tab-pane label="月K" name="month" />
        </el-tabs>

        <div class="legend-inline" v-if="currentQuote">
          <el-tag type="info" effect="plain">{{ currentQuote.symbol }}({{ currentQuote.name }}) · {{ kCategory }}</el-tag>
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
          <el-dropdown trigger="click">
            <el-button size="small" type="primary" plain>指标开关/参数</el-button>
            <template #dropdown>
              <el-dropdown-menu class="ind-menu">
                <div class="ind-section">
                  <div class="ind-row"><el-switch v-model="ind.ma.enabled" /> <span>MA</span></div>
                  <div class="ind-row">
                    <span>周期</span>
                    <el-input-number v-model="ind.ma.p1" :min="2" :max="120" size="small" />
                    <el-input-number v-model="ind.ma.p2" :min="2" :max="120" size="small" />
                    <el-input-number v-model="ind.ma.p3" :min="2" :max="120" size="small" />
                  </div>
                </div>
                <el-dropdown-item divided disabled></el-dropdown-item>
                <div class="ind-section">
                  <div class="ind-row"><el-switch v-model="ind.ema.enabled" /> <span>EMA</span></div>
                  <div class="ind-row">
                    <span>周期</span>
                    <el-input-number v-model="ind.ema.p" :min="2" :max="240" size="small" />
                  </div>
                </div>
                <el-dropdown-item divided disabled></el-dropdown-item>
                <div class="ind-section">
                  <div class="ind-row"><el-switch v-model="ind.boll.enabled" /> <span>BOLL</span></div>
                  <div class="ind-row">
                    <span>周期/K</span>
                    <el-input-number v-model="ind.boll.p" :min="5" :max="120" size="small" />
                    <el-input-number v-model="ind.boll.k" :min="1" :max="4" :step="0.5" size="small" />
                  </div>
                </div>
                <el-dropdown-item divided disabled></el-dropdown-item>
                <div class="ind-section">
                  <div class="ind-row"><el-switch v-model="ind.macd.enabled" /> <span>MACD</span></div>
                  <div class="ind-row">
                    <span>快/慢/信号</span>
                    <el-input-number v-model="ind.macd.fast" :min="2" :max="60" size="small" />
                    <el-input-number v-model="ind.macd.slow" :min="5" :max="120" size="small" />
                    <el-input-number v-model="ind.macd.signal" :min="2" :max="60" size="small" />
                  </div>
                </div>
                <el-dropdown-item divided disabled></el-dropdown-item>
                <div class="ind-section">
                  <div class="ind-row"><el-switch v-model="ind.rsi.enabled" /> <span>RSI</span></div>
                  <div class="ind-row">
                    <span>周期</span>
                    <el-input-number v-model="ind.rsi.p" :min="2" :max="60" size="small" />
                  </div>
                </div>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div ref="klineRef" class="kline-chart"></div>
      </el-card>
 
      <!-- 价格监控 -->
      <el-card class="price-monitor-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <div class="header-left">
              <el-icon class="header-icon"><Monitor /></el-icon>
              <span class="header-title">价格监控</span>
            </div>
            <el-button 
              size="small" 
              :type="showMonitor ? 'warning' : 'primary'"
              @click="showMonitor = !showMonitor"
            >
              <el-icon><View /></el-icon>
              {{ showMonitor ? '隐藏监控' : '显示监控' }}
            </el-button>
          </div>
        </template>
        
        <PriceMonitor v-if="showMonitor" />
        <div v-else class="monitor-placeholder">
          <el-icon class="placeholder-icon"><Monitor /></el-icon>
          <p class="placeholder-text">点击上方按钮开启价格监控</p>
          <el-button type="primary" @click="showMonitor = true">
            <el-icon><View /></el-icon>
            开启监控
          </el-button>
        </div>
      </el-card>

      <!-- 市场概览 -->
      <el-card class="market-overview" shadow="hover">
        <template #header>
          <div class="card-header">
            <div class="header-left">
              <el-icon class="header-icon"><DataBoard /></el-icon>
              <span class="header-title">市场概览</span>
            </div>
            <el-button size="small" type="info" plain @click="refreshOverview">
              <el-icon><Refresh /></el-icon>
              刷新数据
            </el-button>
          </div>
        </template>
        
        <div class="overview-grid">
          <div class="overview-item sz-item">
            <div class="item-icon">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="item-content">
              <div class="item-title">深市股票</div>
              <div class="item-value">{{ overview.szCount || 0 }}</div>
              <div class="item-desc">深圳证券交易所</div>
            </div>
          </div>
          
          <div class="overview-item sh-item">
            <div class="item-icon">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="item-content">
              <div class="item-title">沪市股票</div>
              <div class="item-value">{{ overview.shCount || 0 }}</div>
              <div class="item-desc">上海证券交易所</div>
            </div>
          </div>
          
          <div class="overview-item volume-item">
            <div class="item-icon">
              <el-icon><DataAnalysis /></el-icon>
            </div>
            <div class="item-content">
              <div class="item-title">今日成交</div>
              <div class="item-value">{{ formatVolume(overview.totalVolume || 0) }}</div>
              <div class="item-desc">总成交量</div>
            </div>
          </div>
          
          <div class="overview-item amount-item">
            <div class="item-icon">
              <el-icon><Money /></el-icon>
            </div>
            <div class="item-content">
              <div class="item-title">成交金额</div>
              <div class="item-value">{{ formatAmount(overview.totalAmount || 0) }}</div>
              <div class="item-desc">总成交额</div>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 股票列表（/api/market/list） -->
      <el-card class="stock-list-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <div class="header-left">
              <el-icon class="header-icon"><DataBoard /></el-icon>
              <span class="header-title">股票列表</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <el-select v-model="listMarket" class="market-select" placeholder="选择市场">
                <el-option label="深市 (SZ)" value="SZ" />
                <el-option label="沪市 (SH)" value="SH" />
              </el-select>
              <el-button size="small" type="primary" :loading="listLoading" @click="fetchStockListUI">查询</el-button>
              <el-tag type="info" v-if="listTotal">总数：{{ listTotal }}</el-tag>
              <el-tag type="success" v-if="listItems.length">展示：{{ listItems.length }}</el-tag>
            </div>
          </div>
        </template>
        <el-table :data="listItems" size="small" height="360" v-loading="listLoading">
          <el-table-column prop="symbol" label="代码" width="120" />
          <el-table-column prop="name" label="名称" min-width="160" />
          <el-table-column prop="market" label="市场" width="100" />
        </el-table>
        <div style="display:flex;justify-content:flex-end;margin-top:10px;">
          <el-pagination
            background
            layout="prev, pager, next, sizes, jumper"
            :total="listTotal"
            :page-size="listPageSize"
            :current-page="listPage"
            @current-change="onListPageChange"
            @size-change="onListSizeChange"
            :page-sizes="[50,100,200,500]"
          />
        </div>
      </el-card>

      <!-- 公司基本信息 -->
      <CompanyProfile 
        :symbol="querySymbol" 
        :market="queryMarket"
      />


    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  Search, 
  Refresh, 
  TrendCharts, 
  Close, 
  Monitor, 
  View, 
  DataBoard, 
  DataAnalysis, 
  Money 
} from '@element-plus/icons-vue'
import RealTimeQuoteCard from '../components/RealTimeQuoteCard.vue'
import PriceMonitor from '../components/PriceMonitor.vue'
import CompanyProfile from '../components/CompanyProfile.vue'
import { useMarketStore } from '../stores/market'
import type { Quote } from '../api/market'
import StockSelect from '../components/StockSelect.vue'
import * as echarts from 'echarts'
import { computed } from 'vue'
import { useThemeStore } from '../stores/theme'

const router = useRouter()
const marketStore = useMarketStore()
const themeStore = useThemeStore()
const isDark = computed(() => themeStore.isDark)

// 响应式状态
const querySymbol = ref('')
const queryMarket = ref<'SH' | 'SZ'>('SZ')
const queryLoading = ref(false)
const currentQuote = ref<Quote | null>(null)
const showMonitor = ref(false)
const overview = ref({
  szCount: 0,
  shCount: 0,
  totalVolume: 0,
  totalAmount: 0
})

// /api/market/list 显示状态
const listMarket = ref<'SH'|'SZ'>('SZ')
const listLoading = ref(false)
const listItems = ref<{ symbol: string; name: string; market: 'SH'|'SZ' }[]>([])
const listPage = ref(1)
const listPageSize = ref(100)
const listTotal = ref(0)

async function fetchStockListUI() {
  listLoading.value = true
  try {
    const res = await marketStore.fetchStockList(listMarket.value)
    const allItems = Array.isArray(res.items) ? res.items : []
    listTotal.value = res.count
    const startIndex = (listPage.value - 1) * listPageSize.value
    const endIndex = startIndex + listPageSize.value
    listItems.value = allItems.slice(startIndex, endIndex)
  } catch (e: any) {
    ElMessage.error(e?.message || '获取股票列表失败')
    listItems.value = []
    listTotal.value = 0
  } finally {
    listLoading.value = false
  }
}

function onListPageChange(p: number) {
  listPage.value = p
  void fetchStockListUI()
}
function onListSizeChange(s: number) {
  listPageSize.value = s
  listPage.value = 1
  void fetchStockListUI()
}

// K线参数
const kCategory = ref<'1m'|'5m'|'15m'|'30m'|'60m'|'day'|'week'|'month'>('day')
const kLimit = ref<number>(200)
const kAdjust = ref<'none'|'qfq'|'hfq'>('none')

// 实时模式
const isRealtime = ref(false)
const realtimeInterval = ref(5000)

// 指标状态与参数（持久化）
type IndConfig = {
  ma: { enabled: boolean, p1: number, p2: number, p3: number, p4: number }
  ema: { enabled: boolean, p: number }
  boll: { enabled: boolean, p: number, k: number }
  macd: { enabled: boolean, fast: number, slow: number, signal: number }
  rsi: { enabled: boolean, p: number }
}
const defaultInd: IndConfig = {
  ma: { enabled: true, p1: 5, p2: 10, p3: 20, p4: 60 },
  ema: { enabled: false, p: 20 },
  boll: { enabled: true, p: 20, k: 2 },
  macd: { enabled: true, fast: 12, slow: 26, signal: 9 },
  rsi: { enabled: false, p: 14 }
}
const IND_STORAGE_KEY = 'tdx-kline-ind-config'
function loadInd(): IndConfig {
  try {
    const raw = localStorage.getItem(IND_STORAGE_KEY)
    if (!raw) return defaultInd
    const obj = JSON.parse(raw)
    return { ...defaultInd, ...obj, ma: { ...defaultInd.ma, ...obj?.ma }, ema: { ...defaultInd.ema, ...obj?.ema }, boll: { ...defaultInd.boll, ...obj?.boll }, macd: { ...defaultInd.macd, ...obj?.macd }, rsi: { ...defaultInd.rsi, ...obj?.rsi } }
  } catch { return defaultInd }
}
const ind = ref<IndConfig>(loadInd())
function saveInd() { localStorage.setItem(IND_STORAGE_KEY, JSON.stringify(ind.value)) }

// 指标计算辅助函数（简单实现，前端即可完成）
function sma(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = []
  let sum = 0
  for (let i = 0; i < values.length; i++) {
    sum += values[i]
    if (i >= period) sum -= values[i - period]
    out.push(i >= period - 1 ? Number((sum / period).toFixed(4)) : null)
  }
  return out
}

function ema(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = []
  const k = 2 / (period + 1)
  let prev: number | null = null
  for (let i = 0; i < values.length; i++) {
    const v = values[i]
    if (prev === null) {
      prev = v
      out.push(null)
    } else {
      prev = v * k + (prev as number) * (1 - k)
      out.push(Number((prev as number).toFixed(4)))
    }
  }
  return out
}

function boll(values: number[], period = 20, k = 2) {
  const mid = sma(values, period)
  const upper: (number | null)[] = []
  const lower: (number | null)[] = []
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1 || mid[i] == null) {
      upper.push(null); lower.push(null)
    } else {
      let sum = 0
      for (let j = i - period + 1; j <= i; j++) sum += Math.pow(values[j] - (mid[i] as number), 2)
      const std = Math.sqrt(sum / period)
      upper.push(Number(((mid[i] as number) + k * std).toFixed(4)))
      lower.push(Number(((mid[i] as number) - k * std).toFixed(4)))
    }
  }
  return { upper, mid, lower }
}

function macd(values: number[], fast = 12, slow = 26, signal = 9) {
  const emaFast = ema(values, fast)
  const emaSlow = ema(values, slow)
  const dif: (number | null)[] = []
  for (let i = 0; i < values.length; i++) {
    const a = emaFast[i]
    const b = emaSlow[i]
    dif.push(a != null && b != null ? Number(((a as number) - (b as number)).toFixed(4)) : null)
  }
  const dea: (number | null)[] = []
  let prev: number | null = null
  const k = 2 / (signal + 1)
  for (let i = 0; i < values.length; i++) {
    const d = dif[i]
    if (d == null) { dea.push(null); continue }
    if (prev == null) { prev = d; dea.push(null) }
    else { prev = (d as number) * k + (prev as number) * (1 - k); dea.push(Number((prev as number).toFixed(4))) }
  }
  const hist: (number | null)[] = []
  for (let i = 0; i < values.length; i++) {
    const d = dif[i]; const e = dea[i]
    hist.push(d != null && e != null ? Number(((d as number) - (e as number)).toFixed(4)) : null)
  }
  return { dif, dea, hist }
}

function rsi(values: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = []
  let gain = 0, loss = 0
  for (let i = 1; i < values.length; i++) {
    const change = values[i] - values[i - 1]
    const g = Math.max(change, 0)
    const l = Math.max(-change, 0)
    if (i <= period) {
      gain += g; loss += l
      out.push(null)
    } else {
      gain = (gain * (period - 1) + g) / period
      loss = (loss * (period - 1) + l) / period
      const rs = loss === 0 ? 100 : gain / loss
      const val = loss === 0 ? 100 : 100 - 100 / (1 + rs)
      out.push(Number(val.toFixed(2)))
    }
  }
  out.unshift(null)
  return out
}

// K线图表
const klineRef = ref<HTMLDivElement | null>(null)
let kChart: echarts.ECharts | null = null
function resizeKline() {
  kChart?.resize()
}

// 方法
const goBack = () => {
  router.go(-1)
}

const clearQuery = () => {
  querySymbol.value = ''
  currentQuote.value = null
}

const setQuickQuery = (symbol: string, market: 'SH' | 'SZ') => {
  querySymbol.value = symbol
  queryMarket.value = market
  queryQuote()
}

const queryQuote = async () => {
  const symbol = querySymbol.value.trim().toUpperCase()
  if (!symbol) {
    ElMessage.warning('请输入股票代码')
    return
  }
  
  queryLoading.value = true
  try {
    const quote = await marketStore.fetchQuote(symbol, queryMarket.value)
    currentQuote.value = quote
    ElMessage.success(`成功获取 ${symbol} 的实时报价`)
    // 获取报价后自动加载默认K线（日K，200条）
    kCategory.value = 'day'
    kLimit.value = 200
    await fetchKline()
  } catch (error: any) {
    ElMessage.error(error.message || '查询失败')
    currentQuote.value = null
  } finally {
    queryLoading.value = false
  }
}

function renderKline() {
  if (!currentQuote.value) return
  const symbol = currentQuote.value.symbol
  const bars = marketStore.getBars(symbol)
  if (!bars || bars.length === 0) return

  if (klineRef.value && !kChart) {
    kChart = echarts.init(klineRef.value)
  }
  const dates = bars.map(b => b.time)
  const opens = bars.map(b => b.open)
  const highs = bars.map(b => b.high)
  const lows = bars.map(b => b.low)
  const closes = bars.map(b => b.close)
  const ohlc = bars.map(b => [b.open, b.close, b.low, b.high])
  const vols = bars.map(b => b.volume)

  // 统一格式化，根据周期切换格式
  const formatDateOut = (d: Date, withTime: boolean) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const da = String(d.getDate()).padStart(2, '0')
    if (!withTime) return `${y}-${m}-${da}`
    const hh = String(d.getHours()).padStart(2, '0')
    const mm = String(d.getMinutes()).padStart(2, '0')
    return `${y}-${m}-${da} ${hh}:${mm}`
  }
  const isMinuteCategory = ['1m','5m','15m','30m','60m'].includes(kCategory.value)
  const formatDateLabel = (val: any): string => {
    const withTime = isMinuteCategory
    if (typeof val === 'string') {
      // 常见格式：'YYYY-MM-DD' 或 含时间字符串
      const d = new Date(val)
      if (!Number.isNaN(d.getTime())) return formatDateOut(d, withTime)
      // 无法解析则尽量截取
      if (!withTime) return val.slice(0, 10)
      return val.length >= 16 ? val.slice(0, 16) : val
    }
    if (typeof val === 'number') {
      const d = new Date(val)
      return Number.isNaN(d.getTime()) ? String(val) : formatDateOut(d, withTime)
    }
    return String(val)
  }

  // 指标计算
  const ma5 = sma(closes, ind.value.ma.p1)
  const ma10 = sma(closes, ind.value.ma.p2)
  const ma20 = sma(closes, ind.value.ma.p3)
  const ma60 = sma(closes, ind.value.ma.p4)
  const ema20 = ema(closes, ind.value.ema.p)
  const boll20 = boll(closes, ind.value.boll.p, ind.value.boll.k)
  const macdVal = macd(closes, ind.value.macd.fast, ind.value.macd.slow, ind.value.macd.signal)
  const rsi14 = rsi(closes, ind.value.rsi.p)

  const textColor = isDark.value ? '#cfd3dc' : '#666'
  const gridBg = isDark.value ? '#0f1115' : '#ffffff'
  const splitLine = isDark.value ? '#2c2f36' : '#e5e7eb'
  const panelFillA = isDark.value ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'
  const panelFillB = 'transparent'
  const axisBorder = isDark.value ? '#3a3f46' : '#dcdfe6'
  const upColor = isDark.value ? '#f44e4e' : '#ef5350'
  const downColor = isDark.value ? '#26a69a' : '#26a69a'

  const series: any[] = []
  // 主图K线
  series.push({ type: 'candlestick', data: ohlc, name: 'K线', xAxisIndex: 0, yAxisIndex: 0, itemStyle: { color: upColor, color0: downColor, borderColor: upColor, borderColor0: downColor } })
  // 覆盖指标
  if (ind.value.ma.enabled) {
    series.push({ type: 'line', data: ma5, name: `MA${ind.value.ma.p1}`, xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, smooth: true })
    series.push({ type: 'line', data: ma10, name: `MA${ind.value.ma.p2}`, xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, smooth: true })
    series.push({ type: 'line', data: ma20, name: `MA${ind.value.ma.p3}`, xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, smooth: true })
    series.push({ type: 'line', data: ma60, name: `MA${ind.value.ma.p4}`, xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, smooth: true })
  }
  if (ind.value.ema.enabled) {
    series.push({ type: 'line', data: ema20, name: `EMA${ind.value.ema.p}`, xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, smooth: true })
  }
  if (ind.value.boll.enabled) {
    series.push({ type: 'line', data: boll20.upper, name: 'BOLL上轨', xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, smooth: true })
    series.push({ type: 'line', data: boll20.mid, name: 'BOLL中轨', xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, smooth: true })
    series.push({ type: 'line', data: boll20.lower, name: 'BOLL下轨', xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, smooth: true })
  }
  // 成交量
  series.push({ type: 'bar', data: vols, name: '成交量', xAxisIndex: 1, yAxisIndex: 1, itemStyle: { color: isDark.value ? '#4b5563' : '#91cc75' } })
  // MACD 区
  if (ind.value.macd.enabled) {
    series.push({ type: 'bar', data: macdVal.hist, name: 'MACD', xAxisIndex: 2, yAxisIndex: 2, itemStyle: { color: (val: any) => (val.data >= 0 ? '#f56c6c' : '#73c0de') } })
    series.push({ type: 'line', data: macdVal.dif, name: 'DIF', xAxisIndex: 2, yAxisIndex: 2, showSymbol: false, smooth: true })
    series.push({ type: 'line', data: macdVal.dea, name: 'DEA', xAxisIndex: 2, yAxisIndex: 2, showSymbol: false, smooth: true })
  }
  // RSI 区
  if (ind.value.rsi.enabled) {
    series.push({ type: 'line', data: rsi14, name: `RSI${ind.value.rsi.p}`, xAxisIndex: 3, yAxisIndex: 3, showSymbol: false, smooth: true })
  }

  kChart?.setOption({
    animation: false,
    legend: { show: false },
    axisPointer: {
      link: [{ xAxisIndex: 'all' }],
      label: { backgroundColor: '#777' }
    },
    tooltip: { trigger: 'axis' },
    // 为各子图增加垂直间距与边框，形成明显的面板分区
    grid: [
      { left: 56, right: 20, top: 42, height: '44%', containLabel: false, show: true, borderColor: axisBorder, borderWidth: 1, backgroundColor: panelFillA },
      { left: 56, right: 20, top: '54%', height: '12%', containLabel: false, show: true, borderColor: axisBorder, borderWidth: 1, backgroundColor: panelFillB },
      { left: 56, right: 20, top: '70%', height: '14%', containLabel: false, show: true, borderColor: axisBorder, borderWidth: 1, backgroundColor: panelFillA },
      { left: 56, right: 20, top: '88%', height: '9%', containLabel: false, show: true, borderColor: axisBorder, borderWidth: 1, backgroundColor: panelFillB }
    ],
    xAxis: [
      { type: 'category', data: dates, boundaryGap: true, axisLabel: { hideOverlap: true, color: textColor, formatter: (v: any) => formatDateLabel(v) }, axisLine: { lineStyle: { color: axisBorder, width: 1 } } },
      { type: 'category', data: dates, boundaryGap: true, gridIndex: 1, axisLabel: { hideOverlap: true, color: textColor, formatter: (v: any) => formatDateLabel(v) }, axisLine: { lineStyle: { color: axisBorder, width: 1 } } },
      { type: 'category', data: dates, boundaryGap: true, gridIndex: 2, axisLabel: { hideOverlap: true, color: textColor, formatter: (v: any) => formatDateLabel(v) }, axisLine: { lineStyle: { color: axisBorder, width: 1 } } },
      { type: 'category', data: dates, boundaryGap: true, gridIndex: 3, axisLabel: { hideOverlap: true, color: textColor, formatter: (v: any) => formatDateLabel(v) }, axisLine: { lineStyle: { color: axisBorder, width: 1 } } }
    ],
    yAxis: [
      { type: 'value', scale: true, axisLabel: { color: textColor }, axisLine: { lineStyle: { color: axisBorder, width: 1 } }, splitLine: { lineStyle: { color: splitLine, type: 'dashed' } }, splitArea: { show: true, areaStyle: { color: [panelFillA, panelFillB] } } },
      { type: 'value', gridIndex: 1, axisLabel: { color: textColor }, axisLine: { lineStyle: { color: axisBorder, width: 1 } }, splitLine: { lineStyle: { color: splitLine } }, splitArea: { show: true, areaStyle: { color: [panelFillA, panelFillB] } } },
      { type: 'value', gridIndex: 2, axisLabel: { color: textColor }, axisLine: { lineStyle: { color: axisBorder, width: 1 } }, splitLine: { lineStyle: { color: splitLine } }, splitArea: { show: true, areaStyle: { color: [panelFillA, panelFillB] } } },
      { type: 'value', gridIndex: 3, min: 0, max: 100, axisLabel: { color: textColor }, axisLine: { lineStyle: { color: axisBorder, width: 1 } }, splitLine: { lineStyle: { color: splitLine } }, splitArea: { show: true, areaStyle: { color: [panelFillA, panelFillB] } } }
    ],
    dataZoom: [
      { type: 'inside', xAxisIndex: [0, 1, 2, 3] },
      { type: 'slider', xAxisIndex: [0, 1, 2, 3], bottom: 14 }
    ],
    series,
    backgroundColor: gridBg
  })
  kChart?.resize()
}

const fetchKline = async () => {
  if (!currentQuote.value) {
    ElMessage.warning('请先选择标的并获取实时报价')
    return
  }
  try {
    await marketStore.fetchBars(
      currentQuote.value.symbol,
      currentQuote.value.market,
      kCategory.value,
      kLimit.value,
      kAdjust.value
    )
    ElMessage.success(`已获取 ${currentQuote.value.symbol} 的 ${kCategory.value} K线（${kAdjust.value}，${kLimit.value}条）`)
    renderKline()
  } catch (e: any) {
    ElMessage.error(e?.message || '获取K线失败')
  }
}

const refreshOverview = async () => {
  try {
    // 获取深市股票数量 - 使用fetchStockList获取准确数量
    const szResult = await marketStore.fetchStockList('SZ')
    overview.value.szCount = szResult.count
    
    // 获取沪市股票数量 - 使用fetchStockList获取准确数量
    const shResult = await marketStore.fetchStockList('SH')
    overview.value.shCount = shResult.count
    
    ElMessage.success('市场概览已更新')
  } catch (error: any) {
    ElMessage.error('获取市场概览失败')
  }
}

const formatVolume = (volume: number): string => {
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
}

const formatAmount = (amount: number): string => {
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(2)}亿`
  } else if (amount >= 10000) {
    return `${(amount / 10000).toFixed(2)}万`
  }
  return amount.toFixed(2)
}

// 生命周期
onMounted(() => {
  refreshOverview()
  window.addEventListener('resize', resizeKline)
  if (kChart && klineRef.value) {
    kChart.resize()
  }
})

// 参数变更时重绘
watch(ind, () => { saveInd(); renderKline() }, { deep: true })
// 切换周期时自动获取K线（支持实时/历史模式）
watch(kCategory, async () => {
  if (currentQuote.value) {
    await fetchKline()
  }
})
// 复权变更仅重绘（如需也自动获取，可将其改为 fetchKline）
watch(kAdjust, () => { renderKline() })

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeKline)
  marketStore.stopPollingRealtimeBars()
  if (kChart) {
    kChart.dispose()
    kChart = null
  }
})
</script>

<style scoped>
.market-page {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.market-content {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 卡片通用样式 */
.el-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.el-card:hover {
  box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 18px;
  color: #409eff;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.market-tag {
  margin-left: 8px;
}

/* 快速查询区域 */
.quick-query-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.quick-query-card :deep(.el-card__header) {
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
}

.quick-query-card :deep(.el-card__body) {
  background: rgba(255, 255, 255, 0.05);
}

.query-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.query-form {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 24px;
  backdrop-filter: blur(10px);
}

.form-row {
  display: flex;
  align-items: end;
  gap: 20px;
  flex-wrap: wrap;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 200px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
}

.market-select {
  width: 200px;
}

.stock-select {
  width: 300px;
}

.query-button {
  height: 40px;
  padding: 0 24px;
  font-weight: 600;
}

.quick-actions {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 20px;
  backdrop-filter: blur(10px);
}

.actions-title {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 12px;
}

.actions-list {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.quick-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  transition: all 0.3s ease;
}

.quick-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
}

/* 选项样式 */
.option-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.option-label {
  font-weight: 500;
}

.option-desc {
  font-size: 12px;
  color: #909399;
}

/* 实时报价显示 */
.quote-display {
  border-left: 4px solid #67c23a;
}

/* K线参数卡片 */
.kline-params-card {
  border-left: 4px solid #409eff;
}

/* K线图卡片 */
.kline-chart-card {
  border-left: 4px solid #409eff;
}

.kline-chart {
  width: 100%;
  height: 720px;
}

.legend-inline { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.legend-badges { display: flex; gap: 6px; flex-wrap: wrap; }
.l-badge { font-size: 11px; padding: 2px 6px; border-radius: 10px; background: var(--el-fill-color-light); color: var(--el-text-color-regular); border: 1px solid var(--el-border-color-light); }
.l-badge.ma5 { border-color: #409eff; color: #409eff; }
.l-badge.ma10 { border-color: #67c23a; color: #67c23a; }
.l-badge.ma20 { border-color: #e6a23c; color: #e6a23c; }
.l-badge.ma60 { border-color: #f56c6c; color: #f56c6c; }
.l-badge.ema20 { border-color: #909399; color: #909399; }
.l-badge.boll { border-color: #8e71c7; color: #8e71c7; }
.l-badge.macd { border-color: #f56c6c; color: #f56c6c; }
.l-badge.rsi { border-color: #73c0de; color: #73c0de; }

/* 响应式高度 */
@media (max-width: 1200px) {
  .kline-chart { height: 560px; }
}
@media (max-width: 992px) {
  .kline-chart { height: 480px; }
}
@media (max-width: 768px) {
  .kline-chart { height: 420px; }
}
@media (max-width: 576px) {
  .kline-chart { height: 360px; }
}

/* 价格监控 */
.price-monitor-card {
  border-left: 4px solid #e6a23c;
}

.monitor-placeholder {
  text-align: center;
  padding: 60px 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 2px dashed #dcdfe6;
}

.placeholder-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 16px;
}

.placeholder-text {
  color: #909399;
  margin-bottom: 20px;
  font-size: 14px;
}

/* 市场概览 */
.market-overview {
  border-left: 4px solid #409eff;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.overview-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.overview-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: var(--item-color);
}

.overview-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.sz-item {
  --item-color: #67c23a;
}

.sh-item {
  --item-color: #e6a23c;
}

.volume-item {
  --item-color: #409eff;
}

.amount-item {
  --item-color: #f56c6c;
}

.item-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--item-color);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
}

.item-content {
  flex: 1;
}

.item-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.item-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 4px;
}

.item-desc {
  font-size: 12px;
  color: #c0c4cc;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .market-page {
    padding: 20px;
  }
  
  .form-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .form-item {
    min-width: auto;
  }
  
  .market-select,
  .stock-select {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .market-page {
    padding: 16px;
  }
  
  .market-content {
    gap: 16px;
  }
  
  .query-form {
    padding: 16px;
  }
  
  .overview-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .overview-item {
    padding: 20px;
  }
  
  .item-value {
    font-size: 24px;
  }
  
  .actions-list {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .form-row {
    gap: 16px;
  }
  
  .quick-actions {
    padding: 16px;
  }
  
  .actions-list {
    flex-direction: column;
  }
  
  .quick-btn {
    width: 100%;
  }
}

.ind-menu { padding: 10px 12px; max-width: 420px; }
.ind-section { padding: 6px 0; }
.ind-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.stock-list-card { border-left: 4px solid #67c23a; }
</style>
