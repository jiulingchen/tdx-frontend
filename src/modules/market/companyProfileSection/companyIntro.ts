import { computed } from 'vue'

export interface CompanyIntroProps {
  businessInfo: {
    scope: string
    main: string
    intro: string
    history: string
  }
}

export function useCompanyIntro(props: CompanyIntroProps) {
  const displayIntro = computed(() => {
    const introValue = props.businessInfo.intro || '-'
    if (introValue === '-') return introValue

    // 对公司简介进行格式化处理：去掉多余空格，不换行
    return introValue
      .replace(/\s+/g, ' ')  // 合并多个空格为单个空格
      .trim()
  })

  return {
    displayIntro
  }
}