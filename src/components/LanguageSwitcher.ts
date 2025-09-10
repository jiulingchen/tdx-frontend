import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useI18nStore } from '../modules/user/i18n'

export function useLanguageSwitcher() {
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

  return {
    t,
    currentLocale,
    availableLocales,
    currentLanguageLabel,
    handleLanguageChange
  }
}