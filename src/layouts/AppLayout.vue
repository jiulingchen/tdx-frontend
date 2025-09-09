<template>
  <el-container class="app-layout">
    <el-aside width="240px" class="app-aside">
      <div class="brand">
        <el-icon class="brand-icon"><DataBoard /></el-icon>
        <span class="brand-text">TDX量化系统</span>
      </div>
      <LayeredNavigation />
    </el-aside>
    
    <el-container>
      <el-header class="app-header">
        <Breadcrumbs />
        <div class="right">
          <el-dropdown trigger="click" @command="changeLanguage">
            <el-button class="language-dropdown" size="small">
              {{ i18nStore.currentLocale === 'zh-CN' ? '中文' : 'English' }}
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="zh-CN">中文</el-dropdown-item>
                <el-dropdown-item command="en-US">English</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          
          <el-switch 
            v-model="themeStore.isDark" 
            class="theme-switch"
            active-text="暗黑" 
            inactive-text="明亮" 
            @change="toggleTheme" 
          />
          
          <el-button 
            class="settings-btn" 
            size="small" 
            type="primary" 
            @click="$router.push('/settings')"
          >
            <el-icon><Setting /></el-icon>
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
import { useAppLayout } from './AppLayout'
import '@/assets/styles/layouts/AppLayout.css'
import { 
  DataBoard, 
  ArrowDown, 
  Setting 
} from '@element-plus/icons-vue'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import LayeredNavigation from '../components/LayeredNavigation.vue'

// 使用组合式函数
const {
  activePath,
  themeStore,
  i18nStore,
  toggleTheme,
  changeLanguage
} = useAppLayout()
</script>