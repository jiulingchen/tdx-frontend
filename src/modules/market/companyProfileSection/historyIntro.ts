import { computed } from 'vue'

export interface HistoryIntroProps {
  businessInfo: {
    scope: string
    main: string
    intro: string
    history: string
  }
}

export function useHistoryIntro(props: HistoryIntroProps) {
  const displayHistory = computed(() => {
    const historyValue = props.businessInfo.history || '-'
    if (historyValue === '-') return historyValue

    // 对历史介绍进行格式化处理：去掉多余空格，不换行
    return historyValue
      .replace(/\s+/g, ' ')  // 合并多个空格为单个空格
      .trim()
  })

  return {
    displayHistory
  }
}