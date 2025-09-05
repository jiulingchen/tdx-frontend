<template>
  <el-container class="app-layout" :class="{ dark: themeStore.isDark }">
    <el-aside width="280px" class="app-aside">
      <div class="brand">
        <span class="brand-icon">🚀</span>
        <span class="brand-text">TDX Platform</span>
      </div>
      
      <el-menu 
        :default-active="activePath" 
        router 
        class="app-menu"
        :collapse="false"
        unique-opened
      >
        <LayeredNavigation />
      </el-menu>
    </el-aside>
    
    <el-container>
      <el-header class="app-header">
        <div class="left">
          <el-breadcrumb separator="/">
            <Breadcrumbs />
          </el-breadcrumb>
        </div>
        <div class="right">
          <!-- Language Selector -->
          <el-dropdown @command="changeLanguage" class="language-dropdown">
            <el-button size="small" text>
              {{ i18nStore.currentLocale === 'zh-CN' ? '🇨🇳' : '🇺🇸' }}
              {{ i18nStore.currentLocale === 'zh-CN' ? '中文' : 'EN' }}
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="zh-CN">🇨🇳 中文</el-dropdown-item>
                <el-dropdown-item command="en-US">🇺🇸 English</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <!-- Theme Toggle -->
          <el-switch
            v-model="themeStore.isDark"
            :active-text="themeStore.isDark ? '🌙' : '☀️'"
            @change="toggleTheme"
            class="theme-switch"
          />

          <!-- Settings Button -->
          <el-button size="small" text @click="$router.push('/settings')" class="settings-btn">
            ⚙️
          </el-button>
        </div>
      </el-header>
      
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useThemeStore } from '../stores/theme'
import { useI18nStore } from '../stores/i18n'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import LayeredNavigation from '../components/LayeredNavigation.vue'

const route = useRoute()
const router = useRouter()
const themeStore = useThemeStore()
const i18nStore = useI18nStore()

const activePath = computed(() => route.path)

const toggleTheme = (val: boolean) => {
  themeStore.setTheme(val ? 'dark' : 'light')
}

const changeLanguage = (locale: string) => {
  i18nStore.setLocale(locale as any)
}

onMounted(() => {
  // Theme and i18n stores are already initialized
})
</script>

<style scoped>
.app-layout { 
  min-height: 100vh; 
}

.app-aside { 
  border-right: 1px solid var(--el-border-color-light);
  background-color: var(--el-bg-color);
}

.brand { 
  height: 60px; 
  display: flex; 
  align-items: center; 
  padding: 0 20px; 
  font-weight: 700;
  font-size: 18px;
  border-bottom: 1px solid var(--el-border-color-light);
  background: linear-gradient(135deg, var(--el-color-primary), var(--el-color-primary-light-3));
  color: white;
}

.brand-icon {
  margin-right: 8px;
  font-size: 20px;
}

.brand-text {
  font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif;
}

.app-menu { 
  border-right: none; 
  background-color: transparent;
}

.app-header { 
  display: flex; 
  align-items: center; 
  justify-content: space-between; 
  height: 60px; 
  border-bottom: 1px solid var(--el-border-color-light);
  background-color: var(--el-bg-color);
  padding: 0 20px;
}

.app-main { 
  padding: 20px;
  background-color: var(--el-bg-color-page);
}

.right { 
  display: flex; 
  align-items: center; 
  gap: 16px; 
}

.language-dropdown { 
  margin-right: 8px; 
}

.theme-switch { 
  margin-right: 8px; 
}

.settings-btn { 
  font-size: 18px; 
}

/* 暗色主题适配 */
.dark .brand {
  background: linear-gradient(135deg, var(--el-color-primary-dark-2), var(--el-color-primary));
}

.dark .app-aside {
  background-color: var(--el-bg-color-dark);
}

.dark .app-header {
  background-color: var(--el-bg-color-dark);
}

.dark .app-main {
  background-color: var(--el-bg-color-page-dark);
}
</style>
