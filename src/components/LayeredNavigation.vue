<template>
  <div class="layered-navigation">
    <!-- 特殊页面 -->
    <div class="nav-section special-pages">
      <el-menu-item index="/" class="nav-item">
        <span class="nav-icon">🏠</span>
        {{ i18nStore.getTranslation()('nav.home') }}
      </el-menu-item>
      <el-menu-item index="/docs" class="nav-item">
        <span class="nav-icon">📚</span>
        {{ i18nStore.getTranslation()('nav.docs') }}
      </el-menu-item>
      <el-menu-item index="/settings" class="nav-item">
        <span class="nav-icon">⚙️</span>
        {{ i18nStore.getTranslation()('nav.settings') }}
      </el-menu-item>
    </div>

    <!-- 分层导航 -->
    <div class="nav-layers">
      <div 
        v-for="layer in navigationStructure" 
        :key="layer.key" 
        class="nav-layer"
      >
        <div class="layer-header" @click="toggleLayer(layer.key)">
          <span class="layer-icon">📁</span>
          <span class="layer-title">{{ i18nStore.getTranslation()(layer.label) }}</span>
          <span class="layer-toggle" :class="{ expanded: expandedLayers.includes(layer.key) }">
            ▼
          </span>
        </div>
        
        <el-collapse-transition>
          <div v-show="expandedLayers.includes(layer.key)" class="layer-items">
            <el-menu-item 
              v-for="item in layer.items" 
              :key="item.key"
              :index="item.path"
              :disabled="item.requiresAuth && !authStore.isAuthenticated"
              class="nav-item layer-item"
            >
              <span class="nav-icon">{{ getItemIcon(item.key) }}</span>
              {{ i18nStore.getTranslation()(item.label) }}
            </el-menu-item>
          </div>
        </el-collapse-transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18nStore } from '../stores/i18n'
import { useAuthStore } from '../stores/auth'
import { navigationStructure } from '../config/navigation'

const route = useRoute()
const i18nStore = useI18nStore()
const authStore = useAuthStore()

const expandedLayers = ref<string[]>([])

// 默认展开第一层
onMounted(() => {
  if (navigationStructure.length > 0) {
    expandedLayers.value = [navigationStructure[0].key]
  }
})

const toggleLayer = (layerKey: string) => {
  const index = expandedLayers.value.indexOf(layerKey)
  if (index > -1) {
    expandedLayers.value.splice(index, 1)
  } else {
    expandedLayers.value.push(layerKey)
  }
}

const getItemIcon = (key: string): string => {
  const iconMap: Record<string, string> = {
    // 数据服务层
    market: '📊',
    cb: '📈',
    etf: '📊',
    toolbox: '🔧',
    model: '🔬',
    system: '⚙️',
    
    // 因子计算层
    factor_database: '🗃️',
    factor_quality: '📊',
    factor_risk: '⚠️',
    performance: '📈',
    
    // 智能分析层
    ml_discovery: '🤖',
    factor_selection: '🎯',
    adaptive_model: '🔄',
    intelligent_discovery: '🧠',
    
    // 策略执行层
    strategy: '📋',
    factor_signal: '📡',
    factor_portfolio_strategy: '💼',
    multi_factor_optimizer: '⚡',
    
    // 风险管理层
    factor_correlation: '🔗',
    performance_attribution: '📊',
    factor_risk_parity: '⚖️',
    cross_market_arbitrage: '��',
    
    // 系统支撑层
    gpu_accelerator: '🚀',
    streaming: '💫',
    multi_market: '🌍',
    errors: '🔍',
    factor_microstructure: '🔬',
    factor_time_series_forecast: '📈'
  }
  
  return iconMap[key] || '📄'
}
</script>

<style scoped>
.layered-navigation {
  height: 100%;
  overflow-y: auto;
}

.nav-section {
  margin-bottom: 16px;
}

.special-pages {
  border-bottom: 1px solid var(--el-border-color-light);
  padding-bottom: 16px;
}

.nav-layer {
  margin-bottom: 8px;
}

.layer-header {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.2s;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.layer-header:hover {
  background-color: var(--el-fill-color-light);
}

.layer-icon {
  margin-right: 8px;
  font-size: 16px;
}

.layer-title {
  flex: 1;
  font-size: 14px;
}

.layer-toggle {
  font-size: 12px;
  transition: transform 0.2s;
  color: var(--el-text-color-secondary);
}

.layer-toggle.expanded {
  transform: rotate(180deg);
}

.layer-items {
  margin-left: 20px;
  border-left: 2px solid var(--el-border-color-lighter);
  padding-left: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 6px 12px;
  margin: 2px 0;
  border-radius: 4px;
  transition: all 0.2s;
  font-size: 13px;
}

.nav-item:hover {
  background-color: var(--el-fill-color-light);
}

.nav-item.is-active {
  background-color: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}

.layer-item {
  margin-left: 0;
  border-left: none;
  padding-left: 12px;
}

.nav-icon {
  margin-right: 8px;
  font-size: 14px;
  width: 16px;
  text-align: center;
}

/* 暗色主题适配 */
.dark .layer-header:hover {
  background-color: var(--el-fill-color-dark);
}

.dark .nav-item:hover {
  background-color: var(--el-fill-color-dark);
}

.dark .nav-item.is-active {
  background-color: var(--el-color-primary-dark-2);
}
</style>
