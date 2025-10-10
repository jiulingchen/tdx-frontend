<template>
  <div class="virtual-shareholder-table" ref="containerRef">
    <!-- 表头 -->
    <div class="table-header" :style="{ width: containerWidth + 'px' }">
      <div 
        v-for="(column, index) in columns" 
        :key="index"
        class="header-cell"
        :style="{ 
          width: column.width + 'px',
          left: getColumnLeft(index) + 'px'
        }"
      >
        {{ column.label }}
      </div>
    </div>

    <!-- 虚拟滚动容器 -->
    <div 
      class="table-body" 
      ref="scrollContainerRef"
      @scroll="handleScroll"
      :style="{ 
        height: containerHeight + 'px',
        width: containerWidth + 'px'
      }"
    >
      <!-- 占位元素，用于撑开滚动条 -->
      <div :style="{ height: totalHeight + 'px' }"></div>
      
      <!-- 可见行 -->
      <div 
        class="visible-rows"
        :style="{ 
          transform: `translateY(${offsetY}px)`,
          width: containerWidth + 'px'
        }"
      >
        <div 
          v-for="(row, index) in visibleRows" 
          :key="getRowKey(row, startIndex + index)"
          class="table-row"
          :style="{ height: rowHeight + 'px' }"
        >
          <div 
            v-for="(column, colIndex) in columns" 
            :key="colIndex"
            class="table-cell"
            :style="{ 
              width: column.width + 'px',
              left: getColumnLeft(colIndex) + 'px'
            }"
          >
            <slot 
              :name="column.slot" 
              :row="row" 
              :column="column" 
              :value="getCellValue(row, column.prop)"
            >
              {{ getCellValue(row, column.prop) }}
            </slot>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'

interface Column {
  prop: string
  label: string
  width: number
  slot?: string
}

interface Props {
  data: any[]
  columns: Column[]
  rowHeight?: number
  containerHeight?: number
  bufferSize?: number
}

const props = withDefaults(defineProps<Props>(), {
  rowHeight: 40,
  containerHeight: 400,
  bufferSize: 5
})

// 响应式数据
const containerRef = ref<HTMLElement>()
const scrollContainerRef = ref<HTMLElement>()
const scrollTop = ref(0)
const containerWidth = ref(800)

// 计算属性
const totalHeight = computed(() => props.data.length * props.rowHeight)

const startIndex = computed(() => {
  const index = Math.floor(scrollTop.value / props.rowHeight)
  return Math.max(0, index - props.bufferSize)
})

const endIndex = computed(() => {
  const visibleCount = Math.ceil(props.containerHeight / props.rowHeight)
  const index = startIndex.value + visibleCount + props.bufferSize * 2
  return Math.min(props.data.length - 1, index)
})

const visibleRows = computed(() => {
  return props.data.slice(startIndex.value, endIndex.value + 1)
})

const offsetY = computed(() => {
  return startIndex.value * props.rowHeight
})

// 方法
const getColumnLeft = (index: number): number => {
  return props.columns.slice(0, index).reduce((sum, col) => sum + col.width, 0)
}

const getCellValue = (row: any, prop: string): any => {
  return prop.split('.').reduce((obj, key) => obj?.[key], row)
}

const getRowKey = (row: any, index: number): string => {
  return row.id || row.name || `row-${index}`
}

const handleScroll = (event: Event) => {
  const target = event.target as HTMLElement
  scrollTop.value = target.scrollTop
}

const updateContainerWidth = () => {
  if (containerRef.value) {
    containerWidth.value = containerRef.value.offsetWidth
  }
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    updateContainerWidth()
  })
  
  window.addEventListener('resize', updateContainerWidth)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateContainerWidth)
})

// 监听数据变化
watch(() => props.data, () => {
  scrollTop.value = 0
  if (scrollContainerRef.value) {
    scrollContainerRef.value.scrollTop = 0
  }
})
</script>

<style scoped>
.virtual-shareholder-table {
  position: relative;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
}

.table-header {
  position: relative;
  display: flex;
  background: #f5f7fa;
  border-bottom: 1px solid #e0e0e0;
  z-index: 10;
}

.header-cell {
  position: absolute;
  top: 0;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  color: #606266;
  border-right: 1px solid #e0e0e0;
  background: #f5f7fa;
}

.table-body {
  position: relative;
  overflow: auto;
}

.visible-rows {
  position: absolute;
  top: 0;
  left: 0;
}

.table-row {
  position: relative;
  display: flex;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.table-row:hover {
  background-color: #f5f7fa;
}

.table-row:nth-child(even) {
  background-color: #fafafa;
}

.table-row:nth-child(even):hover {
  background-color: #f0f0f0;
}

.table-cell {
  position: absolute;
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-size: 13px;
  color: #606266;
  border-right: 1px solid #f0f0f0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 滚动条样式 */
.table-body::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.table-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.table-body::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.table-body::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-cell,
  .table-cell {
    font-size: 12px;
    padding: 0 8px;
  }
  
  .table-row {
    height: 36px;
  }
  
  .header-cell {
    height: 36px;
  }
}
</style>
