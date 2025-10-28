import type { IndustryCommentsData, IndustryCommentsProps } from './types/industryCommentsTypes';
/**
 * 业内点评数据管理
 */
export declare function useIndustryComments(props: IndustryCommentsProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        investorInteractions: {
            date: string;
            question: string;
            answer: string;
            type: "\u6295\u8D44\u8005\u95EE" | "\u516C\u53F8\u7B54\u590D";
        }[];
        industryComments: {
            date: string;
            title: string;
            source: string;
            content: string;
        }[];
    } | null, IndustryCommentsData | {
        investorInteractions: {
            date: string;
            question: string;
            answer: string;
            type: "\u6295\u8D44\u8005\u95EE" | "\u516C\u53F8\u7B54\u590D";
        }[];
        industryComments: {
            date: string;
            title: string;
            source: string;
            content: string;
        }[];
    } | null>;
    fetchData: () => Promise<void>;
};
