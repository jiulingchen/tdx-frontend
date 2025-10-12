<template>
  <div class="belonging-industry-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><OfficeBuilding /></el-icon>
        <div class="header-content">
          <h3 class="header-title">所属行业</h3>
          <span class="header-subtitle">Belonging Industry</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div v-show="!isCollapsed" class="section-content">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="2" animated />
      </div>
      
      <div v-else-if="!data || !data.content" class="empty-container">
        <el-empty :image-size="60" description="暂无所属行业数据" />
      </div>
      
      <div v-else-if="industryContent && industryContent !== '暂无所属行业数据'" class="data-container">
        <div class="industry-content">
          {{ industryContent }}
        </div>
      </div>
      
      <div v-else class="empty-container">
        <el-empty :image-size="60" description="暂无所属行业数据" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, watchEffect, shallowRef, nextTick } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty } from 'element-plus'
import { OfficeBuilding, ArrowDown } from '@element-plus/icons-vue'
import type { IndustryAnalysisData } from '../../modules/market/types/industryAnalysisTypes'
import { parseBelongingIndustry } from '../../../modules/market/parsers/industryAnalysisParser'

interface Props {
  data: IndustryAnalysisData | null
  loading: boolean
}

const props = defineProps<Props>()

const isCollapsed = ref(false)

// 使用缓存避免重复解析
const cachedContent = shallowRef<{
  content: string
  lastDataHash: string
}>({
  content: '',
  lastDataHash: ''
})

// 生成数据哈希
const generateDataHash = (data: IndustryAnalysisData | null): string => {
  if (!data?.content) return ''
  return `${data.content.length}-${data.content.slice(0, 100)}`
}

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 优化的计算属性，使用缓存
const industryContent = computed(() => {
  if (!props.data?.content) return ''
  
  const dataHash = generateDataHash(props.data)
  
  // 如果数据没有变化，返回缓存结果
  if (cachedContent.value.lastDataHash === dataHash) {
    return cachedContent.value.content
  }
  
  // 解析新数据并缓存
  const content = parseBelongingIndustry(props.data.content)
  cachedContent.value = {
    content,
    lastDataHash: dataHash
  }
  
  return content
})

// 优化的数据监听，使用watchEffect
watchEffect(async () => {
  await nextTick()
  
  if (!props.data || !props.data.content) {
    isCollapsed.value = true
    return
  }
  
  // 检查解析结果，如果为空则折叠
  const content = industryContent.value
  if (!content || content === '暂无所属行业数据') {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
})
</script>

<style scoped>
.belonging-industry-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-icon {
  font-size: 20px;
  color: #3b82f6;
  background: #dbeafe;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.3s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.loading-container,
.empty-container {
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-content {
  padding: 20px;
}

.data-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.industry-content {
  color: #666;
  line-height: 1.6;
  font-size: 14px;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
  min-height: 60px;
  display: flex;
  align-items: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .section-content {
    padding: 16px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .industry-content {
    font-size: 13px;
  }
}
</style>