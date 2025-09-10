<template>
  <div class="kline-chart-container">
    <!-- 始终渲染包含klineRef的div元素，通过条件控制显示内容 -->
    <div 
      ref="klineRefElement" 
      class="kline-chart-wrapper"
    >
      <div v-if="props.bars && props.bars.length > 0" class="kline-chart" />
      <div v-else class="kline-chart-placeholder">
        <el-empty description="暂无K线数据" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useKlineChartSection } from '@/modules/market/KlineChartSection'

const props = defineProps<{
  symbol?: string
  name?: string
  kCategory?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'
  kAdjust?: 'none' | 'qfq' | 'hfq'
  bars?: any[]
  isDark?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:kCategory', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void
  (e: 'fetch-kline', symbol: string, market: string, category: string, adjust: string): void
}>()

// 使用模板引用
const klineRefElement = ref<HTMLDivElement | null>(null)

// 使用组合式函数，传递所有必要的props
const {
  localKCategory,
  klineRef, // 从组合式函数中获取klineRef
  onCategoryChange,
  renderKline
} = useKlineChartSection(props, emit)

// 同步模板引用
watch(klineRefElement, (newVal) => {
  klineRef.value = newVal;
});

// 监听数据变化并重新渲染
watch(() => [props.bars, props.isDark], () => {
  nextTick(() => {
    renderKline()
  })
}, { deep: true })

// 监听DOM变化并重新渲染
watch(klineRefElement, () => {
  if (klineRefElement.value) {
    nextTick(() => {
      renderKline()
    })
  }
})

onMounted(() => {
  // 确保DOM已渲染后再初始化图表
  nextTick(() => {
    // 同步模板引用
    klineRef.value = klineRefElement.value;
    // 延迟一段时间确保DOM完全渲染
    setTimeout(() => {
      renderKline()
    }, 100)
  })
})

onUnmounted(() => {
  // 清理资源的操作在useKlineChartSection中已经处理
})
</script>

<style scoped>
.kline-chart-container {
  width: 100%;
  height: 100%;
}

.kline-chart-wrapper {
  width: 100%;
  height: 720px;
}

.kline-chart {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(228, 231, 237, 0.6);
  background: rgba(255, 255, 255, 0.8); /* 白色背景，80%透明度 */
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0.2, 1);
}

.kline-chart::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #409eff, #6495ed, #87ceeb);
  opacity: 0.8;
  z-index: 1;
}

.kline-chart:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
  border-color: rgba(64, 158, 255, 0.4);
}

.kline-chart:hover::before {
  opacity: 1;
}

.kline-chart-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.8); /* 白色背景，80%透明度 */
}

/* 响应式高度 */
@media (max-width: 1200px) {
  .kline-chart-wrapper {
    height: 560px;
  }
}

@media (max-width: 992px) {
  .kline-chart-wrapper {
    height: 480px;
  }
}

@media (max-width: 768px) {
  .kline-chart-wrapper {
    height: 420px;
  }
}

@media (max-width: 576px) {
  .kline-chart-wrapper {
    height: 360px;
  }
}
</style>