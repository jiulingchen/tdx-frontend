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
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useI18nStore } from '../stores/i18n'
import { Setting, ArrowDown, Check } from '@element-plus/icons-vue'

const { t } = useI18n()
const i18nStore = useI18nStore()

const currentLocale = computed(() => i18nStore.currentLocale)

const availableLocales = computed(() => [
  { value: 'zh-CN', label: '中文' },
  { value: 'en-US', label: 'English' }
])

const currentLanguageLabel = computed(() => {
  const locale = availableLocales.value.find(l => l.value === currentLocale.value)
  return locale?.label || '中文'
})

const handleLanguageChange = (locale: 'zh-CN' | 'en-US') => {
  i18nStore.setLocale(locale)
}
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