<template>
  <div class="raw-content-section">
    <h3>原始数据</h3>
    <pre class="raw-content">{{ content }}</pre>
  </div>
</template>

<script setup lang="ts">
interface Props {
  content?: string
}

withDefaults(defineProps<Props>(), {
  content: ''
})
</script>

<style scoped>
.raw-content-section {
  margin-top: 24px;
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #f8f9fa;
}

.raw-content-section h3 {
  margin-top: 0;
  color: #606266;
  font-size: 16px;
  font-weight: 600;
}

.raw-content {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: 'Courier New', Courier, monospace;
  font-size: 12px;
  line-height: 1.4;
  color: #303133;
  background-color: #ffffff;
  padding: 12px;
  border-radius: 4px;
  max-height: 300px;
  overflow: auto;
  margin: 0;
}
</style>