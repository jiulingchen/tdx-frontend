import { computed } from 'vue'
import { useRoute, type RouteLocationMatched } from 'vue-router'
import { useI18nStore } from '../stores/i18n'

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