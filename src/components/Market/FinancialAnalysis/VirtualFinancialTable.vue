<template>
  <div class="virtual-financial-table" ref="tableContainer">
    <div class="table-header" :style="{ width: tableWidth + 'px' }">
      <div class="fixed-column header-cell">指标名称</div>
      <div 
        v-for="date in visibleDates" 
        :key="date" 
        class="date-column header-cell"
      >
        <div class="date-header">
          <div class="date-main">{{ formatDateDisplay(date) }}</div>
          <div class="date-quarter">{{ getDateQuarter(date) }}</div>
        </div>
      </div>
    </div>
    
    <div 
      class="table-body" 
      :style="{ height: containerHeight + 'px' }"
      @scroll="handleScroll"
    >
      <div class="table-content" :style="{ height: totalHeight + 'px' }">
        <div 
          class="table-row" 
          v-for="(item, index) in visibleItems" 
          :key="item.name"
          :style="{ 
            transform: `translateY(${getItemOffset(index)}px)`,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0
          }"
        >
          <div class="fixed-column data-cell indicator-name">{{ item.name }}</div>
          <div 
            v-for="date in visibleDates" 
            :key="date" 
            class="data-cell"
          >
            <div class="value-container">
              <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                {{ formatNumber(item.values[date]?.value || 0) }}
              </span>
              <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
              <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                <span class="change-text" :class="getChangeClass(item.values[date].change)">
                  {{ formatChange(item.values[date].change) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { measureTableRenderPerformance } from '@/utils/financialAnalysisPerformance'

interface Props {
  data: any[]
  dates: string[]
  rowHeight?: number
  containerHeight?: number
  formatDateDisplay: (date: string) => string
  getDateQuarter: (date: string) => string
  getValueClass: (value: any) => string
  getChangeClass: (change: number) => string
  formatNumber: (value: any) => string
  formatChange: (change: number) => string
}

const props = withDefaults(defineProps<Props>(), {
  rowHeight: 50,
  containerHeight: 400
})

const tableContainer = ref<HTMLElement>()
const scrollTop = ref(0)

// 计算表格宽度
const tableWidth = computed(() => {
  return 160 + (props.dates.length * 120) // 固定列宽度 + 日期列宽度
})

// 计算总高度
const totalHeight = computed(() => {
  return props.data.length * props.rowHeight
})

// 计算可见区域
const visibleStartIndex = computed(() => {
  return Math.floor(scrollTop.value / props.rowHeight)
})

const visibleEndIndex = computed(() => {
  const visibleCount = Math.ceil(props.containerHeight / props.rowHeight)
  return Math.min(visibleStartIndex.value + visibleCount + 1, props.data.length)
})

// 计算可见项目
const visibleItems = computed(() => {
  return props.data.slice(visibleStartIndex.value, visibleEndIndex.value)
})

// 计算可见日期
const visibleDates = computed(() => {
  return props.dates
})

// 获取项目偏移量
const getItemOffset = (index: number) => {
  return (visibleStartIndex.value + index) * props.rowHeight
}

// 处理滚动
const handleScroll = (event: Event) => {
  const target = event.target as HTMLElement
  scrollTop.value = target.scrollTop
}

// 滚动到顶部
const scrollToTop = () => {
  if (tableContainer.value) {
    const bodyElement = tableContainer.value.querySelector('.table-body') as HTMLElement
    if (bodyElement) {
      bodyElement.scrollTop = 0
    }
  }
}

// 滚动到指定行
const scrollToRow = (index: number) => {
  if (tableContainer.value) {
    const bodyElement = tableContainer.value.querySelector('.table-body') as HTMLElement
    if (bodyElement) {
      bodyElement.scrollTop = index * props.rowHeight
    }
  }
}

// 暴露方法
defineExpose({
  scrollToTop,
  scrollToRow
})
</script>

<style scoped>
.virtual-financial-table {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
  background: white;
}

.table-header {
  display: flex;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-cell {
  padding: 12px 8px;
  text-align: center;
  font-weight: 600;
  font-size: 13px;
  color: #606266;
  border-right: 1px solid #e4e7ed;
  white-space: nowrap;
}

.fixed-column {
  position: sticky;
  left: 0;
  background: #f8f9ff !important;
  z-index: 10;
  min-width: 160px;
  text-align: left !important;
  font-weight: 600;
}

.date-column {
  min-width: 120px;
}

.date-header {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.date-main {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.date-quarter {
  font-size: 10px;
  color: #909399;
  background: #e4e7ed;
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 500;
}

.table-body {
  overflow-y: auto;
  overflow-x: auto;
  position: relative;
}

.table-content {
  position: relative;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #e4e7ed;
  transition: background-color 0.2s ease;
}

.table-row:hover {
  background: #f0f7ff;
}

.table-row:nth-child(even) {
  background: #fafbfc;
}

.data-cell {
  padding: 12px 8px;
  border-right: 1px solid #e4e7ed;
  text-align: center;
  vertical-align: middle;
  min-width: 100px;
}

.indicator-name {
  color: #303133;
  font-size: 13px;
}

.value-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.value-number {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
}

.value-number.positive {
  color: #67c23a;
}

.value-number.negative {
  color: #f56c6c;
}

.value-number.neutral {
  color: #909399;
}

.value-unit {
  font-size: 10px;
  color: #909399;
  background: #f5f7fa;
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 500;
}

.change-indicator {
  margin-top: 2px;
}

.change-text {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 4px;
  border-radius: 3px;
}

.change-text.change-positive {
  color: #67c23a;
  background: #f0f9ff;
}

.change-text.change-negative {
  color: #f56c6c;
  background: #fef0f0;
}

.change-text.change-neutral {
  color: #909399;
  background: #f5f7fa;
}

/* 滚动条样式 */
.table-body::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.table-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.table-body::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.table-body::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
