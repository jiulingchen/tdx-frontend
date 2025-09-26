import { computed } from 'vue'

export interface BasicInfoProps {
  basicInfo: {
    companyName: string
    englishName: string
    shortName: string
    formerName?: string
    relatedListing?: string
    code: string
    industry: string
    securityCategory?: string
    relatedIndices?: string
    listDate: string
    foundDate: string
    capital: string
    legal: string
    generalManager?: string
    secretary: string
    securitiesRepresentative?: string
    phone: string
    fax: string
    website: string
    email: string
    regAddress: string
    officeAddress: string
    auditFirm: string
  }
  formatUrl: (url: string) => string
}

export function useBasicInfo(props: BasicInfoProps) {
  const hasAnyData = computed(() => {
    return props.basicInfo.companyName ||
           props.basicInfo.englishName ||
           props.basicInfo.shortName ||
           props.basicInfo.code ||
           props.basicInfo.industry ||
           props.basicInfo.listDate ||
           props.basicInfo.foundDate ||
           props.basicInfo.capital ||
           props.basicInfo.legal ||
           props.basicInfo.secretary
  })

  return {
    hasAnyData
  }
}