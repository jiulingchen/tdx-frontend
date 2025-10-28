export interface InvestorInteraction {
    date: string;
    question: string;
    answer: string;
    type: '投资者问' | '公司答复';
}
export interface IndustryComment {
    date: string;
    title: string;
    source: string;
    content: string;
}
export interface IndustryCommentsData {
    investorInteractions: InvestorInteraction[];
    industryComments: IndustryComment[];
}
export interface IndustryCommentsProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
export interface InvestorInteractionsProps {
    data: InvestorInteraction[];
    loading: boolean;
}
export interface IndustryCommentsSectionProps {
    data: IndustryComment[];
    loading: boolean;
}
