import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useThemeStore } from '../stores/theme'
import { useI18nStore } from '../stores/i18n'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import LayeredNavigation from '../components/LayeredNavigation.vue'

export const useAppLayout = () => {
  const route = useRoute()
  const router = useRouter()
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
    // Theme and i18n stores are already initialized
  })

  return {
    activePath,
    themeStore,
    i18nStore,
    toggleTheme,
    changeLanguage
  }
}