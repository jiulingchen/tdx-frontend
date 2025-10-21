<template>
  <div class="kline-chart-demo">
    <el-page-header @back="goBack">
      <template #content>
        <div class="page-header-content">
          <h1 class="page-title">K线图组件演示</h1>
          <p class="page-subtitle">实时行情 · 技术分析 · 数据可视化</p>
        </div>
      </template>
    </el-page-header>

    <div class="demo-content">
      <el-card class="demo-card">
        <template #header>
          <div class="card-header">
            <span>使用公共K线图表组件</span>
          </div>
        </template>
        
        <KlineChartSection
          :symbol="symbol"
          :name="stockName"
          :k-category="kCategory"
          :bars="klineData"
          @update:k-category="handleCategoryChange"
          @fetch-kline="handleFetchKline"
        />
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { KlineChartSection } from '@/components/Common/KlineChart'
import { marketApi } from '@/modules/market'

// 路由
const router = useRouter()

// 响应式数据
const symbol = ref('000001')
const stockName = ref('平安银行')
const kCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>('day')
const loading = ref(false)
const error = ref<string | null>(null)
const klineData = ref<any[]>([])

// 获取K线数据
const fetchKlineData = async (
  symbol: string,
  market: string,
  category: string,
  adjust: string
) => {
  if (!symbol) return

  loading.value = true
  error.value = null

  try {
    const data = await marketApi.getBars(
      symbol,
      market as 'SH' | 'SZ',
      category,
      200,
      adjust as 'none' | 'qfq' | 'hfq'
    )

    // 检查数据是否有效
    if (data && Array.isArray(data) && data.length > 0) {
      klineData.value = data
    } else {
      // 如果没有数据，设置为空数组
      klineData.value = []
    }
  } catch (err: any) {
    klineData.value = []
    error.value = err.message || '获取K线数据失败'
  } finally {
    loading.value = false
  }
}

// 处理周期变化
const handleCategoryChange = (category: any) => {
  kCategory.value = category
  fetchKlineData(symbol.value, 'SZ', category, 'none')
}

// 处理获取K线数据事件
const handleFetchKline = (
  symbol: string,
  market: string,
  category: string,
  adjust: string
) => {
  fetchKlineData(symbol, market, category, adjust)
}

// 返回上一页
const goBack = () => {
  router.go(-1)
}

// 组件挂载时获取初始数据
onMounted(() => {
  fetchKlineData(symbol.value, 'SZ', kCategory.value, 'none')
})
</script>

<style scoped>
.kline-chart-demo {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.demo-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.demo-content {
  margin-top: 20px;
}

.demo-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

@media (max-width: 768px) {
  .kline-chart-demo {
    padding: 10px;
  }
  
  .demo-title {
    font-size: 18px;
  }
}
</style>