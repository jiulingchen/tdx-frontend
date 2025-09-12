import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type Theme = 'light' | 'dark' | 'auto'

export interface ThemeConfig {
  primary: string
  secondary: string
  accent: string
  background: string
  surface: string
  text: string
  border: string
}

export const useThemeStore = defineStore('theme', () => {
  // Current theme
  const currentTheme = ref<Theme>('auto')
  
  // Custom theme colors
  const customColors = ref<ThemeConfig>({
    primary: '#409eff',
    secondary: '#67c23a',
    accent: '#e6a23c',
    background: '#ffffff',
    surface: '#f5f7fa',
    text: '#303133',
    border: '#dcdfe6'
  })

  // Available themes
  const themes = ref<Theme[]>(['light', 'dark', 'auto'])

  // Computed properties
  const effectiveTheme = computed(() => {
    if (currentTheme.value === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return currentTheme.value
  })

  const isDark = computed(() => effectiveTheme.value === 'dark')

  // CSS variables for theme
  const themeVariables = computed(() => {
    if (isDark.value) {
      return {
        '--el-bg-color': '#1a1a1a',
        '--el-bg-color-page': '#0a0a0a',
        '--el-text-color-primary': '#ffffff',
        '--el-text-color-regular': '#e0e0e0',
        '--el-border-color': '#404040',
        '--el-border-color-light': '#303030',
        '--el-fill-color': '#2a2a2a',
        '--el-fill-color-light': '#1a1a1a'
      }
    } else {
      return {
        '--el-bg-color': '#ffffff',
        '--el-bg-color-page': '#f5f7fa',
        '--el-text-color-primary': '#303133',
        '--el-text-color-regular': '#606266',
        '--el-border-color': '#dcdfe6',
        '--el-border-color-light': '#e4e7ed',
        '--el-fill-color': '#f0f2f5',
        '--el-fill-color-light': '#fafafa'
      }
    }
  })

  // Actions
  function setTheme(theme: Theme) {
    currentTheme.value = theme
    localStorage.setItem('tdx-theme', theme)
    applyTheme()
  }

  function toggleTheme() {
    const nextTheme = currentTheme.value === 'light' ? 'dark' : 'light'
    setTheme(nextTheme)
  }

  function applyTheme() {
    const root = document.documentElement
    Object.entries(themeVariables.value).forEach(([key, value]) => {
      root.style.setProperty(key, value)
    })
    
    // Add/remove dark class for global styling
    if (isDark.value) {
      document.body.classList.add('dark')
    } else {
      document.body.classList.remove('dark')
    }
  }

  function updateCustomColors(colors: Partial<ThemeConfig>) {
    Object.assign(customColors.value, colors)
    localStorage.setItem('tdx-custom-colors', JSON.stringify(customColors.value))
  }

  function loadFromStorage() {
    const savedTheme = localStorage.getItem('tdx-theme') as Theme
    if (savedTheme && themes.value.includes(savedTheme)) {
      currentTheme.value = savedTheme
    }

    const savedColors = localStorage.getItem('tdx-custom-colors')
    if (savedColors) {
      try {
        const colors = JSON.parse(savedColors)
        Object.assign(customColors.value, colors)
      } catch (e) {
        // console.warn('Failed to parse saved custom colors:', e)
      }
    }
  }

  // Watch for system theme changes
  function setupSystemThemeListener() {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', () => {
      if (currentTheme.value === 'auto') {
        applyTheme()
      }
    })
  }

  // Initialize
  loadFromStorage()
  setupSystemThemeListener()
  applyTheme()

  return {
    // State
    currentTheme,
    customColors,
    themes,
    
    // Computed
    effectiveTheme,
    isDark,
    themeVariables,
    
    // Actions
    setTheme,
    toggleTheme,
    applyTheme,
    updateCustomColors,
    loadFromStorage
  }
}) 