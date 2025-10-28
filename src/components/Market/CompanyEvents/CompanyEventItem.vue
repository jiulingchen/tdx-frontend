<template>
  <div class="company-event-item" :data-event-id="event.id">
    <div class="event-header">
      <div class="event-title-section">
        <h4 class="event-title">{{ event.title }}</h4>
        <div class="event-meta">
          <el-tag 
            :type="getImportanceTagType(event.importance)" 
            size="small"
            class="importance-tag"
          >
            {{ event.importance }}
          </el-tag>
          <el-tag 
            :type="getTypeTagType(event.type)" 
            size="small"
            class="type-tag"
          >
            {{ event.type }}
          </el-tag>
        </div>
      </div>
      <div class="event-date">
        <el-icon><Calendar /></el-icon>
        <el-tooltip :content="getFullDate(event.date)" placement="top">
          <span>{{ formatDate(event.date) }}</span>
        </el-tooltip>
      </div>
    </div>

    <div v-if="event.content" class="event-content">
      <div class="content-header">
        <span class="content-label">内容摘要</span>
        <el-button 
          v-if="shouldShowToggle"
          type="text" 
          size="small" 
          @click="toggleExpanded"
          class="toggle-btn"
        >
          {{ isExpanded ? '收起' : '展开' }}
          <el-icon>
            <component :is="toggleIcon" />
          </el-icon>
        </el-button>
      </div>
      
      <div class="content-body" :class="{ 'expanded': isExpanded }">
        <!-- 懒加载内容 -->
        <div v-if="isVisible" class="content-text" v-html="formattedContent"></div>
        <div v-else class="content-placeholder">
          <el-skeleton :rows="2" animated />
        </div>
        
        <!-- 关键词高亮 -->
        <div v-if="isVisible && highlightedKeywords.length > 0" class="keywords-section">
          <div class="keywords-label">关键词：</div>
          <div class="keywords-list">
            <el-tag 
              v-for="keyword in highlightedKeywords" 
              :key="keyword"
              size="small"
              type="info"
              class="keyword-tag"
            >
              {{ keyword }}
            </el-tag>
          </div>
        </div>
      </div>
    </div>

    <div class="event-footer">
      <div class="event-source">
        <el-icon><Document /></el-icon>
        <span>{{ event.source }}</span>
      </div>
      <div v-if="event.url" class="event-actions">
        <el-button 
          type="primary" 
          size="small" 
          text
          @click="openUrl(event.url)"
        >
          查看详情
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { ElTag, ElButton, ElIcon, ElTooltip, ElSkeleton } from 'element-plus'
import { Calendar, Document, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import type { CompanyEventItemProps } from '../../../modules/market/types/companyEventsTypes'

// Props
const props = defineProps<CompanyEventItemProps>()

// 解构事件数据
const { event } = props

// 懒加载状态
const isVisible = ref(false)
const observer = ref<IntersectionObserver | null>(null)

// 展开/收起状态
const isExpanded = ref(false)

// 内容长度阈值
const CONTENT_LENGTH_THRESHOLD = 200

// 是否显示展开/收起按钮
const shouldShowToggle = computed(() => {
  return event.content && event.content.length > CONTENT_LENGTH_THRESHOLD
})

// 展开/收起图标
const toggleIcon = computed(() => {
  return isExpanded.value ? ArrowUp : ArrowDown
})

// 格式化内容
const formattedContent = computed(() => {
  if (!event.content) return ''
  
  let content = event.content
  
  // 高亮关键词
  const keywords = extractKeywords(content)
  keywords.forEach(keyword => {
    const regex = new RegExp(`(${keyword})`, 'gi')
    content = content.replace(regex, '<mark class="highlight">$1</mark>')
  })
  
  // 格式化段落
  content = content.replace(/\n/g, '<br>')
  
  return content
})

// 提取关键词
const highlightedKeywords = computed(() => {
  if (!event.content) return []
  
  const keywords = extractKeywords(event.content)
  return keywords.slice(0, 5) // 最多显示5个关键词
})

// 提取关键词函数
const extractKeywords = (text: string): string[] => {
  const keywordPatterns = [
    // 财务相关
    /(?:净利润|营业收入|总资产|净资产|每股收益|ROE|ROA|毛利率|净利率)/g,
    // 业务相关
    /(?:主营业务|核心业务|战略|投资|合作|协议|合同)/g,
    // 风险相关
    /(?:风险|警示|异常|重大|重要|紧急)/g,
    // 股权相关
    /(?:股权|股份|股东|控股|参股|增持|减持)/g,
    // 时间相关
    /(?:年度|季度|半年度|月度|预计|预期)/g
  ]
  
  const keywords = new Set<string>()
  
  keywordPatterns.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) {
      matches.forEach(match => {
        if (match.length > 1) {
          keywords.add(match)
        }
      })
    }
  })
  
  return Array.from(keywords)
}

// 切换展开状态
const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
}

// 获取重要性标签样式
const getImportanceTagType = (importance: string) => {
  switch (importance) {
    case '高':
      return 'danger'
    case '中':
      return 'warning'
    case '低':
      return 'success'
    default:
      return 'info'
  }
}

// 获取类型标签样式
const getTypeTagType = (type: string) => {
  switch (type) {
    case '公告':
      return 'primary'
    case '重大事项':
      return 'danger'
    case '财务报告':
      return 'success'
    case '股东大会':
      return 'warning'
    case '投资事项':
      return 'success'
    case '股权变动':
      return 'warning'
    default:
      return 'info'
  }
}

// 格式化日期
const formatDate = (dateStr: string) => {
  try {
    const date = new Date(dateStr)
    const now = new Date()
    const diffTime = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    // 相对时间显示
    if (diffDays === 0) {
      return '今天'
    } else if (diffDays === 1) {
      return '昨天'
    } else if (diffDays < 7) {
      return `${diffDays}天前`
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7)
      return `${weeks}周前`
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30)
      return `${months}个月前`
    } else {
      const years = Math.floor(diffDays / 365)
      return `${years}年前`
    }
  } catch {
    return dateStr
  }
}

// 获取完整日期（用于tooltip）
const getFullDate = (dateStr: string) => {
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'long'
    })
  } catch {
    return dateStr
  }
}

// 打开URL
const openUrl = (url: string) => {
  if (url) {
    window.open(url, '_blank')
  }
}

// 懒加载逻辑
onMounted(async () => {
  await nextTick()
  
  // 创建Intersection Observer
  observer.value = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          isVisible.value = true
          // 一旦可见就停止观察
          observer.value?.unobserve(entry.target)
        }
      })
    },
    {
      rootMargin: '50px', // 提前50px开始加载
      threshold: 0.1
    }
  )
  
  // 开始观察当前元素
  const element = document.querySelector(`[data-event-id="${event.id}"]`)
  if (element && observer.value) {
    observer.value.observe(element)
  }
})
</script>

<style scoped>
.company-event-item {
  padding: 20px;
  transition: background-color 0.3s;
}

.company-event-item:hover {
  background-color: #f8f9fa;
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.event-title-section {
  flex: 1;
  margin-right: 16px;
}

.event-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  line-height: 1.4;
}

.event-meta {
  display: flex;
  gap: 8px;
  align-items: center;
}

.importance-tag,
.type-tag {
  font-size: 12px;
}

.event-date {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #909399;
  font-size: 14px;
  white-space: nowrap;
}

.event-content {
  margin-bottom: 16px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 3px solid #409eff;
  overflow: hidden;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 12px 8px 12px;
  background: #f0f2f5;
  border-bottom: 1px solid #e4e7ed;
}

.content-label {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.toggle-btn {
  color: #409eff;
  font-size: 12px;
  padding: 4px 8px;
}

.content-body {
  padding: 12px;
  transition: all 0.3s ease;
}

.content-body:not(.expanded) .content-text {
  max-height: 120px;
  overflow: hidden;
  position: relative;
}

.content-body:not(.expanded) .content-text::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 30px;
  background: linear-gradient(transparent, #f8f9fa);
  pointer-events: none;
}

.content-text {
  color: #606266;
  line-height: 1.6;
  word-break: break-word;
}

.content-text :deep(.highlight) {
  background: #fff3cd;
  color: #856404;
  padding: 1px 3px;
  border-radius: 2px;
  font-weight: 500;
}

.keywords-section {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e4e7ed;
}

.keywords-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 6px;
}

.keywords-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.keyword-tag {
  font-size: 11px;
  height: 20px;
  line-height: 18px;
}

.event-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.event-source {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #909399;
  font-size: 14px;
}

.event-actions {
  display: flex;
  gap: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .event-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .event-title-section {
    margin-right: 0;
    margin-bottom: 8px;
  }
  
  .event-date {
    align-self: flex-end;
  }
  
  .event-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
