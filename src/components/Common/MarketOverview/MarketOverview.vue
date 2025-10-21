<template>
  <el-card 
    class="market-overview" 
    :class="cardClass"
    shadow="hover"
  >
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon">
            <slot name="icon">
              <DataBoard />
            </slot>
          </el-icon>
          <span class="header-title">{{ title }}</span>
        </div>
        <div class="header-actions">
          <slot name="actions">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleRefresh"
            >
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </slot>
        </div>
      </div>
    </template>

    <div class="overview-content">
      <slot></slot>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DataBoard, Refresh } from '@element-plus/icons-vue'
import '@/assets/styles/components/Common/MarketOverview/MarketOverview.css'

interface Props {
  title?: string
  theme?: 'default' | 'cb' | 'etf'
}

const props = withDefaults(defineProps<Props>(), {
  title: '市场概览',
  theme: 'default'
})

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const cardClass = computed(() => ({
  [`market-overview--${props.theme}`]: true
}))

const handleRefresh = () => {
  emit('refresh')
}
</script>

<style scoped>
.market-overview {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  position: relative;
  overflow: hidden;
}

.market-overview::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.market-overview--cb::before {
  background: linear-gradient(90deg, #67c23a, #67c23a);
}

.market-overview--etf::before {
  background: linear-gradient(90deg, #e6a23c, #e6a23c);
}

.market-overview:hover {
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8);
  margin-bottom: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 22px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.market-overview--cb .header-icon {
  color: #67c23a;
  background: rgba(103, 194, 58, 0.1);
}

.market-overview--etf .header-icon {
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.overview-content {
  padding: 0 10px;
}
</style>