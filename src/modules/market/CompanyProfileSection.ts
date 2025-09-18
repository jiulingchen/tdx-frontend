import CompanyProfile from '../../components/CompanyProfile.vue'

export interface Props {
  symbol?: string
  market?: 'SH' | 'SZ'
}

export const defaultProps = {
  symbol: '',
  market: 'SZ'
}

// 组合式函数
export function useCompanyProfileSection() {
  // 如果需要添加任何逻辑，可以在这里实现
  return {
    defaultProps
  }
}