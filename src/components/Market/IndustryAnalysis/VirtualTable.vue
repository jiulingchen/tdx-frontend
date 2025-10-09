<template>
  <div class="virtual-table-container" ref="containerRef">
    <div class="virtual-table-header">
      <slot name="header"></slot>
    </div>
    
    <div 
      class="virtual-table-body" 
      ref="bodyRef"
      @scroll="handleScroll"
      :style="{ height: containerHeight + 'px' }"
    >
      <div :style="{ height: totalHeight + 'px', position: 'relative' }">
        <div 
          :style="{ 
            transform: `translateY(${offsetY}px)`,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0
          }"
        >
          <slot 
            :items="visibleItems" 
            :startIndex="startIndex"
          ></slot>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'

interface Props {
  items: any[]
  itemHeight: number
  containerHeight: number
  overscan?: number
}

const props = withDefaults(defineProps<Props>(), {
  overscan: 5
})

const containerRef = ref<HTMLElement>()
const bodyRef = ref<HTMLElement>()
const scrollTop = ref(0)

// 计算可见区域
const visibleRange = computed(() => {
  const start = Math.floor(scrollTop.value / props.itemHeight)
  const end = Math.min(
    start + Math.ceil(props.containerHeight / props.itemHeight) + props.overscan,
    props.items.length
  )
  
  return {
    start: Math.max(0, start - props.overscan),
    end
  }
})

// 可见项目
const visibleItems = computed(() => {
  return props.items.slice(visibleRange.value.start, visibleRange.value.end)
})

// 总高度
const totalHeight = computed(() => {
  return props.items.length * props.itemHeight
})

// 偏移量
const offsetY = computed(() => {
  return visibleRange.value.start * props.itemHeight
})

// 开始索引
const startIndex = computed(() => {
  return visibleRange.value.start
})

// 处理滚动
const handleScroll = (event: Event) => {
  const target = event.target as HTMLElement
  scrollTop.value = target.scrollTop
}

// 滚动到指定项目
const scrollToItem = (index: number) => {
  if (bodyRef.value) {
    bodyRef.value.scrollTop = index * props.itemHeight
  }
}

// 滚动到顶部
const scrollToTop = () => {
  if (bodyRef.value) {
    bodyRef.value.scrollTop = 0
  }
}

// 滚动到底部
const scrollToBottom = () => {
  if (bodyRef.value) {
    bodyRef.value.scrollTop = totalHeight.value - props.containerHeight
  }
}

// 暴露方法
defineExpose({
  scrollToItem,
  scrollToTop,
  scrollToBottom
})
</script>

<style scoped>
.virtual-table-container {
  width: 100%;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.virtual-table-header {
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}

.virtual-table-body {
  overflow-y: auto;
  overflow-x: hidden;
}

/* 自定义滚动条样式 */
.virtual-table-body::-webkit-scrollbar {
  width: 6px;
}

.virtual-table-body::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.virtual-table-body::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.virtual-table-body::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
