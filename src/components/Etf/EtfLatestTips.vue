<template>
  <div class="etf-latest-tips">
    <div class="tips-header">
      <h3>ETF最新提示</h3>
      <p v-if="symbol">当前ETF: {{ symbol }}{{ etfName ? `(${etfName})` : '' }}</p>
    </div>
    
    <div class="tips-content">
      <div v-if="loading" class="loading-state">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="error" class="error-state">
        <el-alert
          :title="error"
          type="error"
          show-icon
          :closable="false"
        />
      </div>
      
      <div v-else-if="!tips.length" class="empty-state">
        <el-empty description="暂无ETF提示信息" />
      </div>
      
      <div v-else class="tips-list">
        <div
          v-for="(tip, index) in tips"
          :key="index"
          class="tip-item"
          :class="{ 'tip-important': tip.important }"
        >
          <div class="tip-icon">
            <el-icon v-if="tip.important" color="#ff4d4f"><Warning /></el-icon>
            <el-icon v-else color="#1890ff"><InfoFilled /></el-icon>
          </div>
          <div class="tip-content">
            <div class="tip-title">{{ tip.title }}</div>
            <div class="tip-description">{{ tip.description }}</div>
            <div class="tip-time">{{ formatTime(tip.time) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Warning, InfoFilled } from '@element-plus/icons-vue'

interface EtfTip {
  title: string
  description: string
  time: string
  important: boolean
}

interface Props {
  symbol?: string
  market?: 'SH' | 'SZ'
  etfName?: string
}

const props = withDefaults(defineProps<Props>(), {
  symbol: '',
  market: 'SH',
  etfName: ''
})

// 响应式状态
const tips = ref<EtfTip[]>([])
const loading = ref(false)
const error = ref('')

// 模拟ETF提示数据
const mockTips: EtfTip[] = [
  {
    title: 'ETF净值更新',
    description: '该ETF今日净值已更新，最新净值为2.850元，较昨日上涨1.2%',
    time: new Date().toISOString(),
    important: false
  },
  {
    title: '成分股调整提醒',
    description: '该ETF将于下月进行成分股调整，预计影响权重较大的个股',
    time: new Date(Date.now() - 3600000).toISOString(),
    important: true
  },
  {
    title: '分红公告',
    description: '该ETF将于本月底进行分红，每份分红0.05元',
    time: new Date(Date.now() - 7200000).toISOString(),
    important: false
  }
]

// 方法
const fetchTips = async () => {
  if (!props.symbol) {
    tips.value = []
    return
  }

  loading.value = true
  error.value = ''

  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 根据ETF代码返回不同的提示
    if (props.symbol === '510050') {
      tips.value = [
        {
          title: '华夏上证50ETF',
          description: '跟踪上证50指数，包含50只大盘蓝筹股，是投资者进行大盘投资的重要工具',
          time: new Date().toISOString(),
          important: false
        },
        {
          title: '指数成分股调整',
          description: '上证50指数将于下月进行成分股调整，预计调入3只新股票，调出3只现有股票',
          time: new Date(Date.now() - 1800000).toISOString(),
          important: true
        }
      ]
    } else if (props.symbol === '510300') {
      tips.value = [
        {
          title: '华泰柏瑞沪深300ETF',
          description: '跟踪沪深300指数，覆盖沪深两市300只最具代表性的股票',
          time: new Date().toISOString(),
          important: false
        },
        {
          title: '流动性提醒',
          description: '该ETF流动性充足，日均成交额超过10亿元，适合大额交易',
          time: new Date(Date.now() - 900000).toISOString(),
          important: false
        }
      ]
    } else {
      tips.value = mockTips
    }
  } catch (err) {
    error.value = '获取ETF提示信息失败'
    console.error('获取ETF提示失败:', err)
  } finally {
    loading.value = false
  }
}

const formatTime = (time: string) => {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return date.toLocaleDateString('zh-CN')
  }
}

// 监听symbol变化
watch(() => props.symbol, () => {
  fetchTips()
}, { immediate: true })

// 组件挂载时获取数据
onMounted(() => {
  fetchTips()
})
</script>

<style scoped>
.etf-latest-tips {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.tips-header {
  margin-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 16px;
}

.tips-header h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.tips-header p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.tips-content {
  min-height: 200px;
}

.loading-state,
.error-state,
.empty-state {
  padding: 20px 0;
}

.tips-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tip-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background: #fafafa;
  border-left: 4px solid #1890ff;
  transition: all 0.3s ease;
}

.tip-item:hover {
  background: #f0f8ff;
  transform: translateX(4px);
}

.tip-item.tip-important {
  background: #fff2f0;
  border-left-color: #ff4d4f;
}

.tip-item.tip-important:hover {
  background: #ffe7e6;
}

.tip-icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
}

.tip-content {
  flex: 1;
}

.tip-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.tip-description {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 8px;
}

.tip-time {
  font-size: 12px;
  color: #999;
}

@media (max-width: 768px) {
  .etf-latest-tips {
    padding: 16px;
  }
  
  .tip-item {
    padding: 12px;
  }
  
  .tip-title {
    font-size: 14px;
  }
  
  .tip-description {
    font-size: 13px;
  }
}
</style>
