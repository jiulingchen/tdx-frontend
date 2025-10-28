/**
 * 资本运作相关类型定义
 */
export interface CapitalOperationItem {
    id: string;
    date: string;
    title: string;
    content: string;
    amount?: string;
    status?: string;
    source?: string;
}
export interface FundingSourceItem extends CapitalOperationItem {
    sourceType: string;
    issueStartDate: string;
    issuePrice: string;
    amount: string;
}
export interface ProjectInvestmentItem extends CapitalOperationItem {
    projectName: string;
    investmentAmount: string;
    constructionPeriod: string;
    averageProfitRate: string;
}
export interface EquityInvestmentItem extends CapitalOperationItem {
    endDate: string;
    targetCompanyName: string;
    initialInvestmentAmount: string;
    initialShareCount: string;
    endBookValue: string;
    endShareCount: string;
    reportPeriodProfitLoss: string;
}
export interface EquityTransferItem extends CapitalOperationItem {
    announcementDate: string;
    transactionProgress: string;
    transferor: string;
    transferee: string;
    transactionTarget: string;
    transactionAmount: string;
    transactionShares: string;
    transactionOverview: string;
}
export interface MergerAcquisitionItem extends CapitalOperationItem {
    announcementDate: string;
    transactionAmount: string;
    transactionOverview: string;
}
export interface AssetSaleItem extends CapitalOperationItem {
    assetType: string;
    saleAmount: string;
    buyer: string;
    saleReason: string;
}
export interface EquityPledgeItem extends CapitalOperationItem {
    pledgor: string;
    pledgee: string;
    pledgeAmount: string;
    pledgeRatio: string;
    pledgeDate: string;
    releaseDate?: string;
}
export interface EquityFreezeItem extends CapitalOperationItem {
    frozenParty: string;
    freezeAmount: string;
    freezeRatio: string;
    freezeDate: string;
    releaseDate?: string;
    freezeReason: string;
}
export interface ShareRepurchaseItem extends CapitalOperationItem {
    announcementDate: string;
    transactionProgress: string;
    maxRepurchaseShares: string;
    minRepurchaseShares: string;
    maxRepurchaseAmount: string;
    minRepurchaseAmount: string;
    maxRepurchasePrice: string;
    minRepurchasePrice: string;
    deadlineDate: string;
    actualRepurchaseShares: string;
    actualRepurchaseAmount: string;
    actualMinPrice: string;
    actualMaxPrice: string;
}
export interface MajorGuaranteeItem extends CapitalOperationItem {
    guarantor: string;
    guaranteeAmount: string;
    guaranteeType: string;
    guaranteePeriod: string;
    guaranteePurpose: string;
}
export interface CapitalOperationsData {
    fundingSource: FundingSourceItem[];
    projectInvestment: ProjectInvestmentItem[];
    equityInvestment: EquityInvestmentItem[];
    equityTransfer: EquityTransferItem[];
    mergerAcquisition: MergerAcquisitionItem[];
    assetSale: AssetSaleItem[];
    equityPledge: EquityPledgeItem[];
    equityFreeze: EquityFreezeItem[];
    shareRepurchase: ShareRepurchaseItem[];
    majorGuarantee: MajorGuaranteeItem[];
    updateDate: string;
}
export interface CapitalOperationsProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
export interface CapitalOperationsSectionData {
    capitalOperationsData: CapitalOperationsData | null;
    loading: boolean;
    error: string | null;
    hasData: boolean;
    isEmpty: boolean;
    refresh: () => Promise<void>;
    fetchCapitalOperations: (symbol: string, market: string) => Promise<void>;
}
