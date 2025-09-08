<template>
  <el-card class="price-monitor-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Monitor /></el-icon>
          <span class="header-title">价格监控</span>
        </div>
        <el-button 
          size="small" 
          :type="showMonitor ? 'warning' : 'primary'"
          @click="toggleMonitor"
        >
          <el-icon><View /></el-icon>
          {{ showMonitor ? '隐藏监控' : '显示监控' }}
        </el-button>
      </div>
    </template>
    
    <PriceMonitor v-if="showMonitor" />
    <div v-else class="monitor-placeholder">
      <el-icon class="placeholder-icon"><Monitor /></el-icon>
      <p class="placeholder-text">点击上方按钮开启价格监控</p>
      <el-button type="primary" @click="toggleMonitor">
        <el-icon><View /></el-icon>
        开启监控
      </el-button>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { Monitor, View } from '@element-plus/icons-vue'
import { usePriceMonitorSection } from './PriceMonitorSection'
import PriceMonitor from '../PriceMonitor.vue'
import './PriceMonitorSection.css'

// 直接在组件中定义默认属性，避免引用外部变量
const props = withDefaults(defineProps<{
  showMonitor?: boolean
}>(), {
  showMonitor: false
})

const emit = defineEmits<{
  (e: 'update:showMonitor', value: boolean): void
}>()

// 使用组合式函数
const { toggleMonitor } = usePriceMonitorSection(props, emit)

</script>