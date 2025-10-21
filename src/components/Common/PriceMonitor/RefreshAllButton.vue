<template>
  <el-button size="small" type="info" @click="onClick" :loading="loading">
    <el-icon><Refresh /></el-icon>
    {{ text }}
  </el-button>
</template>

<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'

interface Props {
  loading?: boolean
  text?: string
}

withDefaults(defineProps<Props>(), {
  loading: false,
  text: '刷新全部'
})

const emit = defineEmits<{
  (e: 'click'): void
}>()

const onClick = () => {
  emit('click')
}
</script>