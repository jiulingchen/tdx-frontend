/**
 * CompanyProfileSection组件统一导出入口
 * 避免直接导入子组件，实现解耦
 */
export declare const CompanyProfileSectionComponents: {
    BasicInfo: () => Promise<typeof import("*.vue")>;
    BusinessInfo: () => Promise<typeof import("*.vue")>;
    BusinessScope: () => Promise<typeof import("*.vue")>;
    CompanyIntro: () => Promise<typeof import("*.vue")>;
    HistoryIntro: () => Promise<typeof import("*.vue")>;
    IpoInfo: () => Promise<typeof import("*.vue")>;
    MainBusiness: () => Promise<typeof import("*.vue")>;
    RawContent: () => Promise<typeof import("*.vue")>;
    RelatedCompanies: () => Promise<typeof import("*.vue")>;
};
/**
 * 获取CompanyProfileSection子组件
 */
export declare function getCompanyProfileComponent(componentName: keyof typeof CompanyProfileSectionComponents): (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>);
