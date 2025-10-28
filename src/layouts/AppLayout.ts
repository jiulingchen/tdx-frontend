import {computed, onMounted} from 'vue'
import {useRoute} from 'vue-router'
import {useI18nStore, useThemeStore} from '@/stores'

export const useAppLayout = () => {
  const route = useRoute()
  const themeStore = useThemeStore()
  const i18nStore = useI18nStore()

  const activePath = computed(() => route.path)

  const toggleTheme = (val: boolean) => {
    themeStore.setTheme(val ? 'dark' : 'light')
  }

  const changeLanguage = (locale: string) => {
    i18nStore.setLocale(locale as 'zh-CN' | 'en-US')
  }

  onMounted(() => {
    // 初始化逻辑（如果需要）
  })

  return {
    activePath,
    themeStore,
    i18nStore,
    toggleTheme,
    changeLanguage
  }
}
