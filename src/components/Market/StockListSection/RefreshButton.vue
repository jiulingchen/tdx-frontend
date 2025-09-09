<template>
  <el-button size="small" type="success" @click="onClick">
    <el-icon><Refresh /></el-icon>
    {{ text }}
  </el-button>
</template>

<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  text?: string
}>(), {
  text: '刷新'
})

const emit = defineEmits<{
  (e: 'click'): void
}>()

const onClick = () => {
  emit('click')
}
</script>