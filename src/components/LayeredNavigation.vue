<template>
  <div class="layered-navigation">
    <!-- 特殊页面 -->
    <div class="nav-section special-pages">
      <el-menu :default-active="route.path" class="app-menu" mode="vertical" :collapse="false" :unique-opened="false" router>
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
      </el-menu>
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
            <div
              v-for="item in layer.items"
              :key="item.key"
              class="nav-item layer-item"
              :class="{ 
                'is-active': route.path === item.path,
                'is-disabled': item.requiresAuth && !authStore.isAuthenticated
              }"
              @click="handleNavItemClick(item)"
            >
              <span class="nav-icon">{{ getItemIcon(item.key) }}</span>
              <span>{{ i18nStore.getTranslation()(item.label) }}</span>
            </div>
          </div>
        </el-collapse-transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {useLayeredNavigation} from '@/modules/layout/LayeredNavigation'
import type {NavigationItem} from '@/types/navigation'
import {useRouter} from 'vue-router'
import '@/assets/styles/components/LayeredNavigation.css'

// 使用组合式函数
const {
  route,
  i18nStore,
  authStore,
  expandedLayers,
  navigationStructure,
  toggleLayer,
  getItemIcon
} = useLayeredNavigation()

const router = useRouter()

function handleNavItemClick(item: NavigationItem) {
  // 如果项被禁用（需要认证但未认证），则不处理
  if (item.requiresAuth && !authStore.isAuthenticated) {
    return
  }
  // 如果有路径，则进行路由跳转
  if (item.path) {
    router.push(item.path)
  }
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
  cursor: pointer;
}

.nav-item:hover:not(.is-disabled) {
  background-color: var(--el-fill-color-light);
}

.nav-item.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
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
