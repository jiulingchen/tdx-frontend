<template>
  <el-button
    size="small"
    type="primary"
    :icon="Refresh"
    @click="$emit('click')"
    class="refresh-button"
  >
    刷新
  </el-button>
</template>

<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'

defineEmits<{
  (e: 'click'): void
}>()
</script>

<style scoped>
.refresh-button {
  display: flex;
  align-items: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .refresh-button {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .refresh-button {
    width: 100%;
    justify-content: center;
  }
}
</style>