<template>
  <div class="block-pre main-content" id="business-main">
    <div class="content-text main-business-text">{{ displayMain }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  businessInfo: {
    scope: string
    main: string
    intro: string
    history: string
  }
}>()

const displayMain = computed(() => {
  const mainValue = props.businessInfo.main || '-'
  if (mainValue === '-') return mainValue
  
  // 对主营业务进行格式化处理：去掉多余空格，不换行
  return mainValue
    .replace(/\s+/g, ' ')  // 合并多个空格为单个空格
    .trim()
})
</script>

<style scoped>
.block-pre {
  white-space: pre-wrap; /* 保持原有的换行行为 */
  word-break: break-word; /* 允许单词换行 */
  line-height: 1.7;
  color: #606266;
  font-size: 14px;
  padding: 16px;
  border-radius: 8px;
  background-color: #fafafa;
  border: 1px solid #ebeef5;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.block-pre::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(to bottom, #409eff, #67c23a, #e6a23c, #f56c6c);
}

.block-pre:hover {
  background-color: #f5f7fa;
  border-color: #dcdfe6;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.content-text {
  padding-left: 12px;
}

.main-business-text {
  font-weight: 500;
  color: #409eff;
}

.main-content {
  color: #409eff;
  font-weight: 500;
  background-color: #ecf5ff;
  border-color: #b3d8ff;
}

.main-content:hover {
  background-color: #d9ecff;
  border-color: #409eff;
}

/* Webkit浏览器滚动条样式 */
.block-pre::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.block-pre::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 3px;
}

.block-pre::-webkit-scrollbar-thumb {
  background-color: #c0c4cc;
  border-radius: 3px;
  transition: background-color 0.3s ease;
}

.block-pre::-webkit-scrollbar-thumb:hover {
  background-color: #a0a4aa;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .block-pre {
    padding: 12px;
    font-size: 13px;
  }
  
  .content-text {
    padding-left: 8px;
  }
}
</style>