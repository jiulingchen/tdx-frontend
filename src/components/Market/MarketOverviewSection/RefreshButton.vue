<template>
  <el-button size="small" type="info" plain @click="onClick">
    <el-icon><Refresh /></el-icon>
    {{ text }}
  </el-button>
</template>

<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  text?: string
}>(), {
  text: '刷新数据'
})

const emit = defineEmits<{
  (e: 'click'): void
}>()

const onClick = () => {
  emit('click')
}
</script>