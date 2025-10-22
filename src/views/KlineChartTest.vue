<template>
  <div class="kline-chart-test">
    <h1>K线图测试页面</h1>
    <el-button @click="loadTestData">加载测试数据</el-button>
    <el-button @click="loadRealData" type="primary">加载真实数据</el-button>
    <el-button @click="checkData" type="warning">检查数据结构</el-button>
    
    <div v-if="loading" class="loading">加载中...</div>
    <div v-if="error" class="error">{{ error }}</div>
    
    <div class="data-info" v-if="dataInfo">
      <h3>数据信息:</h3>
      <p>数据条数: {{ dataInfo.count }}</p>
      <p>第一根K线: {{ dataInfo.firstBar }}</p>
      <p>最后一根K线: {{ dataInfo.lastBar }}</p>
    </div>
    
    <KlineChart 
      :symbol="symbol"
      :name="name"
      :bars="bars"
      :kCategory="kCategory"
      :isDark="isDark"
      @fetch-kline="handleFetchKline"
      @update:kCategory="handleCategoryChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import KlineChart from '@/components/Common/KlineChart/KlineChart.vue'
import type { Schemas } from '@/types/generated/api-types'
import { marketApi } from '@/modules/market/marketApi'

const symbol = ref('000001')
const name = ref('平安银行')
const kCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>('day')
const isDark = ref(false)
const loading = ref(false)
const error = ref('')
const dataInfo = ref<any>(null)

// 生成测试数据
const bars = ref<Schemas.Bar[]>([])

const loadTestData = () => {
  console.log('加载测试数据')
  const testData: Schemas.Bar[] = []
  const basePrice = 15.0
  const baseVolume = 1000000
  
  for (let i = 0; i < 30; i++) {
    const open = basePrice + (Math.random() - 0.5) * 2
    const close = open + (Math.random() - 0.5) * 2
    const high = Math.max(open, close) + Math.random() * 1
    const low = Math.min(open, close) - Math.random() * 1
    const volume = baseVolume + Math.random() * 500000
    
    testData.push({
      symbol: '000001',
      market: 'SZ',
      category: 'day',
      time: `2023-05-${String(i + 1).padStart(2, '0')}`,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.round(volume),
      amount: Math.round(volume * ((open + close) / 2))
    })
  }
  
  bars.value = testData
  updateDataInfo(testData)
}

const loadRealData = async () => {
  console.log('加载真实数据')
  loading.value = true
  error.value = ''
  
  try {
    const response = await marketApi.getBars('000001', 'SZ', 'day', 30, 'none')
    console.log('API响应:', response)
    
    if (response && response.data && Array.isArray(response.data)) {
      bars.value = response.data
      updateDataInfo(response.data)
    } else {
      error.value = '数据格式不正确'
      console.error('数据格式不正确:', response)
    }
  } catch (err: any) {
    error.value = `获取数据失败: ${err.message || err}`
    console.error('获取数据失败:', err)
  } finally {
    loading.value = false
  }
}

const checkData = () => {
  console.log('检查数据结构')
  console.log('当前数据:', bars.value)
  console.log('数据类型:', typeof bars.value)
  console.log('是否为数组:', Array.isArray(bars.value))
  
  if (bars.value && bars.value.length > 0) {
    const firstBar = bars.value[0]
    if (firstBar) {
      console.log('第一条数据:', firstBar)
      console.log('第一条数据类型:', typeof firstBar)
      
      // 检查字段类型
      console.log('open类型:', typeof firstBar.open, '值:', firstBar.open)
      console.log('close类型:', typeof firstBar.close, '值:', firstBar.close)
      console.log('high类型:', typeof firstBar.high, '值:', firstBar.high)
      console.log('low类型:', typeof firstBar.low, '值:', firstBar.low)
      console.log('volume类型:', typeof firstBar.volume, '值:', firstBar.volume)
    }
  }
}

const updateDataInfo = (data: Schemas.Bar[]) => {
  if (data && data.length > 0) {
    dataInfo.value = {
      count: data.length,
      firstBar: JSON.stringify(data[0]),
      lastBar: JSON.stringify(data[data.length - 1])
    }
  } else {
    dataInfo.value = null
  }
}

const handleFetchKline = (symbol: string, market: string, category: string, adjust: string) => {
  console.log('获取K线数据:', { symbol, market, category, adjust })
  loadRealData()
}

const handleCategoryChange = (category: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month') => {
  kCategory.value = category
  console.log('周期变更:', category)
}
</script>

<style scoped>
.kline-chart-test {
  padding: 20px;
}

.loading {
  color: #409eff;
  font-size: 16px;
  margin: 10px 0;
}

.error {
  color: #f56c6c;
  font-size: 16px;
  margin: 10px 0;
}

.data-info {
  background: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  margin: 15px 0;
}

.data-info h3 {
  margin-top: 0;
}

.data-info p {
  margin: 5px 0;
}
</style>