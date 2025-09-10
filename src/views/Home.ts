import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useI18nStore } from '../modules/user/i18n'

export function useHome() {
  const { t } = useI18n()
  const i18nStore = useI18nStore()

  const stats = ref({
    strategies: 12,
    activeStrategies: 8,
    totalReturns: 15.6,
    systemStatus: 'online'
  })

  onMounted(() => {
    // 加载路由特定的翻译
    i18nStore.loadRouteMessagesForRoute('home')
  })

  return {
    t,
    stats
  }
}