<template>
  <div class="etf-list-section">
    <el-card class="list-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h3>ETF列表</h3>
            <el-tag type="info" size="small">{{ listMarket === 'SH' ? '上交所' : '深交所' }}</el-tag>
          </div>
          <div class="header-right">
            <el-button size="small" @click="handleRefresh" :loading="loading">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选和搜索 -->
      <div class="filter-section">
        <div class="filter-row">
          <div class="filter-item">
            <el-select
              v-model="listMarket"
              placeholder="选择市场"
              size="small"
              @change="handleMarketChange"
            >
              <el-option label="上交所" value="SH" />
              <el-option label="深交所" value="SZ" />
            </el-select>
          </div>
          
          <div class="filter-item">
            <el-select
              v-model="categoryFilter"
              placeholder="选择分类"
              size="small"
              clearable
            >
              <el-option label="全部" value="" />
              <el-option label="宽基指数" value="宽基指数" />
              <el-option label="行业主题" value="行业主题" />
              <el-option label="策略指数" value="策略指数" />
            </el-select>
          </div>
          
          <div class="filter-item">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索ETF代码或名称"
              size="small"
              clearable
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </div>
      </div>

      <!-- ETF列表 -->
      <div class="etf-list">
        <div v-if="loading" class="loading-container">
          <el-skeleton :rows="5" animated />
        </div>
        
        <div v-else-if="filteredItems.length === 0" class="empty-container">
          <el-empty description="暂无ETF数据" />
        </div>
        
        <div v-else class="etf-grid">
          <div
            v-for="etf in paginatedItems"
            :key="etf.symbol"
            class="etf-card"
            @click="handleViewDetails(etf)"
          >
            <div class="etf-header">
              <div class="etf-symbol">{{ etf.symbol }}</div>
              <div class="etf-market">
                <el-tag :type="etf.market === 'SH' ? 'primary' : 'success'" size="small">
                  {{ etf.market === 'SH' ? '上交所' : '深交所' }}
                </el-tag>
              </div>
            </div>
            
            <div class="etf-name">{{ etf.name }}</div>
            
            <div class="etf-price">
              <div class="price-main">
                <span class="price-value">{{ formatPrice(etf.lastPrice) }}</span>
                <span class="price-unit">元</span>
              </div>
              <div class="price-change" :class="getChangeClass(etf.changePercent)">
                <span class="change-value">{{ formatChange(etf.changePercent) }}</span>
                <span class="change-percent">{{ formatPercent(etf.changePercent) }}</span>
              </div>
            </div>
            
            <div class="etf-meta">
              <div class="meta-item">
                <span class="meta-label">成交量:</span>
                <span class="meta-value">{{ formatVolume(etf.volume) }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">成交额:</span>
                <span class="meta-value">{{ formatAmount(etf.amount) }}</span>
              </div>
            </div>
            
            <div class="etf-actions">
              <el-button size="small" type="primary" plain @click.stop="handleQuickQuery(etf)">
                快速查询
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="filteredItems.length > 0" class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredItems.length"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'

interface EtfItem {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
  lastPrice: number
  changePercent: number
  volume: number
  amount: number
  category?: string
}

interface Props {
  listMarket?: 'SH' | 'SZ'
  loading?: boolean
  items?: EtfItem[]
  page?: number
  pageSize?: number
  total?: number
}

interface Emits {
  (e: 'fetch-list'): void
  (e: 'page-change', page: number): void
  (e: 'size-change', pageSize: number): void
  (e: 'update:listMarket', market: 'SH' | 'SZ'): void
  (e: 'search', keyword: string): void
  (e: 'refresh'): void
  (e: 'view-details', item: EtfItem): void
  (e: 'quick-query', item: EtfItem): void
}

const props = withDefaults(defineProps<Props>(), {
  listMarket: 'SH',
  loading: false,
  items: () => [],
  page: 1,
  pageSize: 20,
  total: 0
})

const emit = defineEmits<Emits>()

// 响应式数据
const listMarket = ref(props.listMarket)
const categoryFilter = ref('')
const searchKeyword = ref('')
const currentPage = ref(props.page)
const pageSize = ref(props.pageSize)

// 计算属性
const filteredItems = computed(() => {
  let filtered = props.items || []
  
  // 按分类过滤
  if (categoryFilter.value) {
    filtered = filtered.filter(item => item.category === categoryFilter.value)
  }
  
  // 按关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item => 
      item.symbol.toLowerCase().includes(keyword) ||
      item.name.toLowerCase().includes(keyword)
    )
  }
  
  return filtered
})

const paginatedItems = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredItems.value.slice(start, end)
})

// 方法
const handleMarketChange = (market: 'SH' | 'SZ') => {
  listMarket.value = market
  currentPage.value = 1
  emit('update:listMarket', market)
}

const handleSearch = (keyword: string) => {
  searchKeyword.value = keyword
  currentPage.value = 1
  emit('search', keyword)
}

const handleRefresh = () => {
  emit('refresh')
}

const handleViewDetails = (item: EtfItem) => {
  emit('view-details', item)
}

const handleQuickQuery = (item: EtfItem) => {
  emit('quick-query', item)
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  emit('page-change', page)
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  emit('size-change', size)
}

// 格式化方法
const formatPrice = (price: number) => {
  return price.toFixed(3)
}

const formatChange = (change: number) => {
  return change >= 0 ? `+${change.toFixed(3)}` : change.toFixed(3)
}

const formatPercent = (percent: number) => {
  return `(${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%)`
}

const formatVolume = (volume: number) => {
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(1)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(1)}万`
  }
  return volume.toString()
}

const formatAmount = (amount: number) => {
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(1)}亿`
  } else if (amount >= 10000) {
    return `${(amount / 10000).toFixed(1)}万`
  }
  return amount.toString()
}

const getChangeClass = (change: number) => {
  return change >= 0 ? 'positive' : 'negative'
}

// 监听props变化
watch(() => props.listMarket, (newVal) => {
  listMarket.value = newVal
})

watch(() => props.page, (newVal) => {
  currentPage.value = newVal
})

watch(() => props.pageSize, (newVal) => {
  pageSize.value = newVal
})
</script>

<style scoped>
.etf-list-section {
  width: 100%;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  overflow: hidden;
}

.list-card {
  border: none;
  box-shadow: none;
  background: transparent;
  border-radius: 0;
  overflow: visible;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px 12px 0 0;
  padding: 16px 20px;
  position: relative;
}

.card-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #667eea, #764ba2, #667eea);
  background-size: 200% 100%;
  animation: gradientShift 3s ease-in-out infinite;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-left h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.filter-section {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.filter-row {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-item {
  min-width: 120px;
}

.etf-list {
  min-height: 400px;
}

.loading-container,
.empty-container {
  padding: 40px 0;
}

.etf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.etf-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fff;
}

.etf-card:hover {
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
  transform: translateY(-2px);
}

.etf-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.etf-symbol {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.etf-name {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.etf-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.price-main {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-value {
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.price-unit {
  font-size: 12px;
  color: #999;
}

.price-change {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.change-value {
  font-size: 14px;
  font-weight: 500;
}

.change-percent {
  font-size: 12px;
}

.price-change.positive .change-value,
.price-change.positive .change-percent {
  color: #f56c6c;
}

.price-change.negative .change-value,
.price-change.negative .change-percent {
  color: #67c23a;
}

.etf-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 12px;
  color: #999;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-label {
  font-size: 11px;
}

.meta-value {
  font-weight: 500;
  color: #666;
}

.etf-actions {
  display: flex;
  justify-content: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

@media (max-width: 768px) {
  .etf-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-item {
    min-width: auto;
  }
}
</style>