import { computed } from 'vue'

export interface BusinessScopeProps {
  businessInfo: {
    scope: string
    main: string
    intro: string
    history: string
  }
}

export function useBusinessScope(props: BusinessScopeProps) {
  const displayScope = computed(() => {
    const scopeValue = props.businessInfo.scope || '-'
    if (scopeValue === '-') return scopeValue

    // 对经营范围进行格式化处理：去掉多余空格，不换行
    return scopeValue
      .replace(/\s+/g, ' ')  // 合并多个空格为单个空格
      .trim()
  })

  return {
    displayScope
  }
}