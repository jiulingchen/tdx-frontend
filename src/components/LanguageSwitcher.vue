<template>
  <el-dropdown @command="handleLanguageChange" trigger="click">
    <el-button type="text" class="language-switcher">
      <el-icon><Setting /></el-icon>
      <span>{{ currentLanguageLabel }}</span>
      <el-icon class="el-icon--right"><ArrowDown /></el-icon>
    </el-button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item 
          v-for="locale in availableLocales" 
          :key="locale.value"
          :command="locale.value"
          :class="{ 'is-active': currentLocale === locale.value }"
        >
          <el-icon v-if="currentLocale === locale.value"><Check /></el-icon>
          {{ locale.label }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
import { useLanguageSwitcher } from './LanguageSwitcher.ts'
import './LanguageSwitcher.css'
import { Setting, ArrowDown, Check } from '@element-plus/icons-vue'

// 使用组合式函数
const {
  currentLocale,
  availableLocales,
  currentLanguageLabel,
  handleLanguageChange
} = useLanguageSwitcher()
</script>

<style scoped>
.language-switcher {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.language-switcher:hover {
  background-color: var(--el-fill-color-light);
}

.is-active {
  color: var(--el-color-primary);
  font-weight: 500;
}

.el-dropdown-menu__item {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style> 