import {computed} from 'vue'
import {type RouteLocationMatched, useRoute} from 'vue-router'
import {useI18nStore} from '@/modules/user/i18n'

export function useBreadcrumbs() {
  const route = useRoute()
  const i18nStore = useI18nStore()

  const crumbs = computed(() => route.matched)

  const getCrumbLabel = (m: RouteLocationMatched) => {
    const t = i18nStore.getTranslation()
    const titleKey = (m.meta as any)?.titleKey as string | undefined
    if (titleKey) return t(titleKey)
    if (m.meta?.title) return m.meta.title as string
    return (m.name as string) || m.path
  }

  return {
    crumbs,
    getCrumbLabel
  }
}