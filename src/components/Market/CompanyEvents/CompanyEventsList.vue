<template>
  <div class="company-events-list">
    <div v-if="loading" class="center">
      <el-skeleton :rows="5" animated />
    </div>
    
    <div v-else-if="error" class="center">
      <el-alert :title="error" type="error" show-icon />
    </div>

    <div v-else-if="!data || data.length === 0" class="center">
      <el-empty description="暂无公司大事数据" />
    </div>

    <div v-else>
      <!-- 按类型分组显示 -->
      <div v-for="(events, type) in eventsByType" :key="type" class="event-type-section">
        <div class="type-header">
          <h3>{{ type }}</h3>
          <el-tag :type="getTypeTagType(type)" size="small">
            {{ events.length }} 项
          </el-tag>
        </div>
        
        <div class="events-container">
          <CompanyEventItem
            v-for="event in events"
            :key="event.id"
            :event="event"
            class="event-item"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { ElSkeleton, ElEmpty, ElAlert, ElTag } from 'element-plus'
import type { CompanyEventsListProps, CompanyEvent } from '../../../modules/market/types/companyEventsTypes'
import CompanyEventItem from './CompanyEventItem.vue'

// Props
const props = defineProps<CompanyEventsListProps>()

// 使用shallowRef优化大数据集性能
const eventsByType = computed(() => {
  if (!props.data) return {}
  
  // 使用Map提高性能
  const typeMap = new Map<string, CompanyEvent[]>()
  
  for (const event of props.data) {
    if (!typeMap.has(event.type)) {
      typeMap.set(event.type, [])
    }
    typeMap.get(event.type)!.push(event)
  }
  
  // 转换为普通对象
  const result: Record<string, CompanyEvent[]> = {}
  for (const [type, events] of typeMap) {
    result[type] = events
  }
  
  return result
})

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
</script>

<style scoped>
.company-events-list {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  padding: 20px;
}

.event-type-section {
  border-bottom: 1px solid #ebeef5;
}

.event-type-section:last-child {
  border-bottom: none;
}

.type-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #ebeef5;
}

.type-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.events-container {
  padding: 0;
}

.event-item {
  border-bottom: 1px solid #f0f0f0;
}

.event-item:last-child {
  border-bottom: none;
}
</style>
