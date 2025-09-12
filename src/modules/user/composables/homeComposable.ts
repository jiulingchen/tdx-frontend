import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useI18nStore } from '@/modules/user/i18n'

// 定义统计数据接口
interface HomeStats {
  strategies: number
  activeStrategies: number
  totalReturns: number
  systemStatus: string
}

// Home 组件的组合式函数
export function useHome() {
  const { t } = useI18n()
  const i18nStore = useI18nStore()

  // 统计数据
  const stats = ref<HomeStats>({
    strategies: 12,
    activeStrategies: 8,
    totalReturns: 15.6,
    systemStatus: t('home.statusOnline')
  })

  // 组件挂载时加载翻译资源
  onMounted(() => {
    // 加载路由特定的翻译
    i18nStore.loadRouteMessagesForRoute('home')
  })

  return {
    t,
    stats
  }
}