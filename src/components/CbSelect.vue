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
      :key="item.symbol + '-' + item.market"
      :label="formatLabel(item)"
      :value="item.symbol"
    />
  </el-select>
</template>

<script setup lang="ts">
// 使用类型导入方式导入Props和Emits
import type { Props, Emits } from '../modules/cb/CbSelect'
// 使用命名导入方式导入defaultProps和useCbSelect
import { defaultProps, useCbSelect } from '../modules/cb/CbSelect'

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
} = useCbSelect(props, emit)

</script>

<style scoped>

</style>