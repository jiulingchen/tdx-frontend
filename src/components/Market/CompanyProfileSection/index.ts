/**
 * CompanyProfileSection组件统一导出入口
 * 避免直接导入子组件，实现解耦
 */

export const CompanyProfileSectionComponents = {
  BasicInfo: () => import('./BasicInfo.vue'),
  BusinessInfo: () => import('./BusinessInfo.vue'),
  BusinessScope: () => import('./BusinessScope.vue'),
  CompanyIntro: () => import('./CompanyIntro.vue'),
  HistoryIntro: () => import('./HistoryIntro.vue'),
  IpoInfo: () => import('./IpoInfo.vue'),
  MainBusiness: () => import('./MainBusiness.vue'),
  RawContent: () => import('./RawContent.vue'),
  RelatedCompanies: () => import('./RelatedCompanies.vue'),
}

/**
 * 获取CompanyProfileSection子组件
 */
export function getCompanyProfileComponent(componentName: keyof typeof CompanyProfileSectionComponents) {
  return CompanyProfileSectionComponents[componentName]
}

