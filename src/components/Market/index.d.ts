/**
 * Market组件统一导出入口
 * 避免直接导入子组件，实现解耦
 */
export declare const MarketComponents: {
    IndustryAnalysisComponents: () => Promise<typeof import("*.vue")>;
    CompanyProfileSection: () => Promise<typeof import("*.vue")>;
    LatestReminder: () => Promise<typeof import("*.vue")>;
    InstitutionalHoldings: () => Promise<typeof import("*.vue")>;
    ConceptSectors: () => Promise<typeof import("*.vue")>;
    RiskWarning: () => Promise<typeof import("*.vue")>;
    FinancialIndicators: () => Promise<typeof import("*.vue")>;
    ReportSummary: () => Promise<typeof import("*.vue")>;
    SubjectChanges: () => Promise<typeof import("*.vue")>;
    RingAnalysis: () => Promise<typeof import("*.vue")>;
    CapitalStructure: () => Promise<typeof import("*.vue")>;
    ShareholdersSection: () => Promise<typeof import("*.vue")>;
    CapitalOperations: () => Promise<typeof import("*.vue")>;
    IndustryComments: () => Promise<typeof import("*.vue")>;
    CompanyEventsSection: () => Promise<typeof import("*.vue")>;
    ResearchReportsSection: () => Promise<typeof import("*.vue")>;
    BusinessAnalysis: () => Promise<typeof import("*.vue")>;
    MainFundsTracking: () => Promise<typeof import("*.vue")>;
    DividendsSplits: () => Promise<typeof import("*.vue")>;
    ExecutiveGovernance: () => Promise<typeof import("*.vue")>;
    DragonTigerList: () => Promise<typeof import("*.vue")>;
    RelatedStocks: () => Promise<typeof import("*.vue")>;
};
/**
 * 获取组件（兼容Vue的defineAsyncComponent）
 */
export declare function getMarketComponent(componentName: keyof typeof MarketComponents): (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>) | (() => Promise<typeof import("*.vue")>);
export * from './CompanyProfileSection';
