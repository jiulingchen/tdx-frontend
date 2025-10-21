<template>
  <el-button size="small" type="primary" @click="onClick">
    <el-icon><Plus /></el-icon>
    添加监控
  </el-button>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'

const emit = defineEmits<{
  (e: 'click'): void
}>()

const onClick = () => {
  emit('click')
}
</script>