<template>
  <el-select
    v-model="internalValue"
    :placeholder="placeholder"
    filterable
    clearable
    remote
    :remote-method="onRemoteSearch"
    :loading="loading"
    :reserve-keyword="true"
    style="width: 100%;"
    @change="onChange"
    @clear="clearSearch"
  >
    <el-option
      v-for="item in options"
      :key="item.symbol"
      :label="formatLabel(item)"
      :value="item.symbol"
    />
  </el-select>
</template>

<script setup lang="ts">
// 使用类型导入方式导入Props和Emits
import type { Emits, Props } from '@/modules/etf/EtfSelect'
// 使用命名导入方式导入defaultProps和useEtfSelect
import { defaultProps, useEtfSelect } from '@/modules/etf/EtfSelect'

const props = withDefaults(defineProps<Props>(), defaultProps)
const emit = defineEmits<Emits>()

// 使用组合式函数
const {
  internalValue,
  options,
  loading,
  onRemoteSearch,
  onChange,
  formatLabel,
  clearSearch
} = useEtfSelect(props, emit)

</script>

<style scoped>
/* 样式已在全局样式中定义 */
</style>