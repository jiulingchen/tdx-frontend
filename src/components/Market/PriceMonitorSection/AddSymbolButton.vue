<template>
  <el-button size="small" type="primary" @click="onClick">
    <el-icon><Plus /></el-icon>
    {{ text }}
  </el-button>
</template>

<script setup lang="ts">
import {Plus} from '@element-plus/icons-vue'
import { useAddSymbolButton } from '@/modules/market/PriceMonitorSection/addSymbolButton'

const props = withDefaults(defineProps<{
  text?: string
}>(), {
  text: '添加监控'
})

const emit = defineEmits<{
  (e: 'click'): void
}>()

const { onClick } = useAddSymbolButton(props, emit)
</script>