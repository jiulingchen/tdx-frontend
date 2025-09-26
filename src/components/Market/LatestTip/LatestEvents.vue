<template>
  <div class="latest-tip-section">
    <h4 class="section-title">{{ data.title || '最新事项' }}</h4>
    <div class="events-container">
      <!-- 最新公告 -->
      <div v-if="data.announcements?.length" class="event-category">
        <div class="event-category-header announcement-header">
          <span class="event-category-icon">📢</span>
          <h5 class="event-category-title">最新公告</h5>
          <div class="event-count-badge">{{ data.announcements.length }}</div>
        </div>
        <div class="event-list">
          <div v-for="(item, i) in data.announcements" :key="i" class="event-item announcement-item">
            <div class="event-content-text">{{ item }}</div>
          </div>
        </div>
      </div>

      <!-- 最新报道 -->
      <div v-if="data.reports?.length" class="event-category">
        <div class="event-category-header report-header">
          <span class="event-category-icon">📰</span>
          <h5 class="event-category-title">最新报道</h5>
          <div class="event-count-badge">{{ data.reports.length }}</div>
        </div>
        <div class="event-list">
          <div v-for="(item, i) in data.reports" :key="i" class="event-item report-item">
            <div class="event-content-text">{{ item }}</div>
          </div>
        </div>
      </div>

      <!-- 分红扩股 -->
      <div v-if="data.dividends?.length" class="event-category">
        <div class="event-category-header dividend-header">
          <span class="event-category-icon">💰</span>
          <h5 class="event-category-title">分红扩股</h5>
          <div class="event-count-badge">{{ data.dividends.length }}</div>
        </div>
        <div class="event-list">
          <div v-for="(item, i) in data.dividends" :key="i" class="event-item dividend-item">
            <div class="event-content-text">{{ item }}</div>
          </div>
        </div>
      </div>

      <!-- 特别提示 -->
      <div v-if="data.specials?.length" class="event-category">
        <div class="event-category-header special-header">
          <span class="event-category-icon">⭐</span>
          <h5 class="event-category-title">特别提示</h5>
          <div class="event-count-badge">{{ data.specials.length }}</div>
        </div>
        <div class="event-list">
          <div v-for="(item, i) in data.specials" :key="i" class="event-item special-item">
            <div class="event-content-text">{{ item }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLatestEvents } from '@/modules/market/latestEvents'

const props = defineProps<{
  data: {
    title?: string
    announcements?: string[]
    reports?: string[]
    dividends?: string[]
    specials?: string[]
  }
}>()

// 使用组合式函数（虽然这个组件逻辑简单，但为了保持一致性）
useLatestEvents(props)
</script>

<style scoped>
.latest-tip-section {
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 20px;
}

.latest-tip-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.latest-tip-section:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  transform: translateY(-3px);
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #2d3d50;
  margin: 0;
  letter-spacing: 0.5px;
  padding: 20px 24px 16px;
}

.events-container {
  padding: 0 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.event-category {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  border: 1px solid #e6ebf5;
  background: #ffffff;
  transition: all 0.3s ease;
}

.event-category:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transform: translateY(-3px);
}

.event-category-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  font-weight: 600;
  border-bottom: 1px solid #e6ebf5;
  background: linear-gradient(120deg, #f8faff, #f0f7ff);
}

.event-category-icon {
  font-size: 20px;
  margin-right: 12px;
}

.event-category-title {
  font-size: 18px;
  margin: 0;
  color: #2d3d50;
  flex: 1;
}

.event-count-badge {
  background: linear-gradient(120deg, #0969da, #1a7f37);
  color: white;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 20px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.event-list {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.event-item {
  padding: 16px;
  background: linear-gradient(120deg, #fafcff, #f0f7ff);
  border-radius: 12px;
  border: 1px solid #e6ebf5;
  transition: all 0.3s ease;
}

.event-item:hover {
  background: linear-gradient(120deg, #f0f7ff, #e6f0ff);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.event-content-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  margin: 0;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .latest-tip-section {
    border-radius: 12px;
    margin-bottom: 16px;
  }
  
  .latest-tip-section::before {
    height: 3px;
  }
  
  .section-title {
    font-size: 18px;
    padding: 16px 20px 12px;
  }
  
  .events-container {
    padding: 0 16px 16px;
    gap: 16px;
  }
  
  .event-category {
    border-radius: 14px;
  }
  
  .event-category-header {
    padding: 14px 16px;
  }
  
  .event-category-icon {
    font-size: 18px;
    margin-right: 10px;
  }
  
  .event-category-title {
    font-size: 16px;
  }
  
  .event-list {
    padding: 16px;
    gap: 12px;
  }
  
  .event-item {
    padding: 14px;
  }
  
  .event-content-text {
    font-size: 13px;
  }
}
</style>