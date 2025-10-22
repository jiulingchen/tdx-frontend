<template>
  <el-button size="small" type="primary" :icon="Refresh" @click="onClick">
    刷新
  </el-button>
</template>

<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'

const emit = defineEmits<{
  (e: 'click'): void
}>()

const onClick = () => {
  emit('click')
}
</script>