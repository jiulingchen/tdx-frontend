<template>
  <div class="page-header-wrapper">
    <el-page-header @back="goBack">
      <template #content>
        <div class="page-header-content">
          <div class="header-wrapper">
            <div class="icon-wrapper" @mouseenter="handleIconHover" @mouseleave="handleIconLeave">
              <el-icon class="page-icon" :class="{ 'icon-rotate': isIconRotating }">
                <TrendCharts />
              </el-icon>
              <div class="pulse-ring"></div>
              <div class="pulse-ring-inner"></div>
            </div>
            <div class="title-wrapper">
              <h1 class="page-title">{{ title }}</h1>
              <p class="page-subtitle">{{ subtitle }}</p>
              <div class="header-stats">
                <el-tag 
                  v-for="(tag, index) in tags" 
                  :key="index"
                  :type="tag.type" 
                  effect="dark" 
                  size="small"
                >
                  {{ tag.text }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </template>
    </el-page-header>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { TrendCharts } from '@element-plus/icons-vue'

interface Tag {
  type: 'primary' | 'success' | 'warning' | 'info' | 'danger'
  text: string
}

interface Props {
  title: string
  subtitle?: string
  tags?: Tag[]
}

withDefaults(defineProps<Props>(), {
  subtitle: '实时行情 · 深度分析 · 智能监控',
  tags: () => [
    { type: 'primary', text: '实时数据' },
    { type: 'success', text: '深度分析' },
    { type: 'warning', text: '智能预警' }
  ]
})

const emit = defineEmits<{
  back: []
}>()

const isIconRotating = ref(false)

const handleIconHover = () => {
  isIconRotating.value = true
}

const handleIconLeave = () => {
  isIconRotating.value = false
}

const goBack = () => {
  emit('back')
}
</script>

<style scoped>
.page-header-wrapper {
  background: transparent; /* 背景由页面控制 */
  color: var(--page-header-text-color, inherit); /* 文字颜色可被页面覆盖 */
  padding: 30px 0;
  margin-bottom: 32px;
  position: relative;
  overflow: hidden;
}

.page-header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  position: relative;
  z-index: 2;
  width: 100%;
}

.header-wrapper {
  display: flex;
  align-items: center;
  gap: 20px;
}

.icon-wrapper {
  position: relative;
  cursor: pointer;
}

.page-icon {
  font-size: 48px;
  transition: transform 0.3s ease;
}

.icon-rotate {
  transform: rotate(360deg);
}

.pulse-ring,
.pulse-ring-inner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.pulse-ring {
  width: 60px;
  height: 60px;
}

.pulse-ring-inner {
  width: 80px;
  height: 80px;
  animation-delay: 0.5s;
}

@keyframes pulse {
  0% {
    transform: translate(-50%, -50%) scale(0.8);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 0;
  }
}

.title-wrapper h1 {
  margin: 0 0 8px 0;
  font-size: 32px;
  font-weight: 700;
  color: var(--page-header-title-color, currentColor);
}

.title-wrapper p {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: var(--page-header-subtitle-color, rgba(0, 0, 0, 0.6));
}

.header-stats {
  display: flex;
  gap: 8px;
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .page-header-content {
    padding: 0 20px;
  }
}

@media (max-width: 1200px) {
  .page-header-content {
    padding: 0 16px;
  }
}

@media (max-width: 768px) {
  .header-wrapper {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }
  
  .title-wrapper h1 {
    font-size: 28px;
  }
  
  .title-wrapper p {
    font-size: 14px;
  }
  
  .page-header-content {
    padding: 0 16px;
  }
}

@media (max-width: 480px) {
  .title-wrapper h1 {
    font-size: 24px;
  }
  
  .header-stats {
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
  }
  
  .page-header-content {
    padding: 0 12px;
  }
}
</style>
