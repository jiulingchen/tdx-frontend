import { computed } from 'vue'

export interface BusinessInfoProps {
  businessInfo: {
    scope: string
    main: string
    intro: string
    history: string
  }
}

export function useBusinessInfo(props: BusinessInfoProps) {
  const hasAnyData = computed(() => {
    return props.businessInfo.scope ||
           props.businessInfo.main ||
           props.businessInfo.intro ||
           props.businessInfo.history
  })

  return {
    hasAnyData
  }
}