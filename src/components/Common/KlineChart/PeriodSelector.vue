<template>
  <div class="period-selector">
    <el-tabs
      v-model="localKCategory"
      class="kline-tabs"
      @tab-change="onCategoryChange"
    >
      <el-tab-pane label="1分" name="1m" />
      <el-tab-pane label="5分" name="5m" />
      <el-tab-pane label="15分" name="15m" />
      <el-tab-pane label="30分" name="30m" />
      <el-tab-pane label="60分" name="60m" />
      <el-tab-pane label="日K" name="day" />
      <el-tab-pane label="周K" name="week" />
      <el-tab-pane label="月K" name="month" />
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { usePeriodSelector } from './usePeriodSelector'
import type { PeriodSelectorProps, PeriodSelectorEmits } from './types'
import '@/assets/styles/components/Common/KlineChart/PeriodSelector.css'

const props = defineProps<PeriodSelectorProps>()
const emit = defineEmits<PeriodSelectorEmits>()

const { localKCategory, onCategoryChange } = usePeriodSelector(props, emit)
</script>