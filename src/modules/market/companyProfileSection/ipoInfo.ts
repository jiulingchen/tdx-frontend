import { computed } from 'vue'
import type { IpoInfo } from '@/modules/market/companyProfile'

export interface IpoInfoProps {
  ipoInfo: IpoInfo
}

export function useIpoInfo(props: IpoInfoProps) {
  // 计算是否有数据
  const hasAnyData = computed(() => {
    return props.ipoInfo.listDate ||
           props.ipoInfo.issueVolume ||
           props.ipoInfo.issuePrice ||
           props.ipoInfo.totalMv ||
           props.ipoInfo.underwriter
  })

  const hasSubscriptionData = computed(() => {
    return props.ipoInfo.onlineOversubscription ||
           props.ipoInfo.offlineOversubscription ||
           props.ipoInfo.offlineValidVolume ||
           props.ipoInfo.paidUpShares ||
           props.ipoInfo.abandonedShares
  })

  const hasFirstDayData = computed(() => {
    return props.ipoInfo.firstOpen ||
           props.ipoInfo.firstClose ||
           props.ipoInfo.dilutedPe ||
           props.ipoInfo.weightedPe
  })

  const hasInstitutionData = computed(() => {
    return props.ipoInfo.underwriter || props.ipoInfo.sponsor
  })

  // 格式化函数
  const formatVolume = (volume: string, unit?: string): string => {
    if (!volume) return '-'
    const unitStr = unit || '股'
    return `${volume}${unitStr}`
  }

  const formatMoney = (money: string): string => {
    if (!money) return '-'
    const num = parseFloat(money.replace(/[^\d.]/g, ''))
    if (isNaN(num)) return money

    if (num >= 100000000) {
      return (num / 100000000).toFixed(2) + '亿'
    } else if (num >= 10000) {
      return (num / 10000).toFixed(2) + '万'
    }
    return num.toLocaleString('zh-CN')
  }

  return {
    hasAnyData,
    hasSubscriptionData,
    hasFirstDayData,
    hasInstitutionData,
    formatVolume,
    formatMoney
  }
}