import { computed } from 'vue'

export interface MainBusinessProps {
  businessInfo: {
    scope: string
    main: string
    intro: string
    history: string
  }
}

export function useMainBusiness(props: MainBusinessProps) {
  const displayMain = computed(() => {
    const mainValue = props.businessInfo.main || '-'
    if (mainValue === '-') return mainValue

    // 对主营业务进行格式化处理：去掉多余空格，不换行
    return mainValue
      .replace(/\s+/g, ' ')  // 合并多个空格为单个空格
      .trim()
  })

  return {
    displayMain
  }
}