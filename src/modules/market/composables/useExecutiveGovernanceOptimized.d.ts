import type { ExecutiveGovernanceData, ExecutiveGovernanceSectionProps } from '../types/executiveGovernanceTypes';
/**
 * 使用优化的高层治理数据
 */
export declare function useExecutiveGovernanceOptimized(props: ExecutiveGovernanceSectionProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        symbol: string;
        companyName: string;
        updateDate: string;
        executives: {
            name: string;
            position: string;
            gender: string;
            age: string;
            education: string;
            termStart: string;
            termEnd: string;
            salary: string;
            shares: string;
            shareRatio: string;
            resume: string;
        }[];
        boardMembers: {
            name: string;
            position: string;
            gender: string;
            age: string;
            education: string;
            termStart: string;
            termEnd: string;
            salary: string;
            shares: string;
            shareRatio: string;
            resume: string;
            isIndependent: boolean;
        }[];
        supervisoryMembers: {
            name: string;
            position: string;
            gender: string;
            age: string;
            education: string;
            termStart: string;
            termEnd: string;
            salary: string;
            shares: string;
            shareRatio: string;
            resume: string;
        }[];
        boardSize: number;
        independentDirectorCount: number;
        supervisorySize: number;
        averageAge: number;
        averageSalary: string;
    } | null, ExecutiveGovernanceData | {
        symbol: string;
        companyName: string;
        updateDate: string;
        executives: {
            name: string;
            position: string;
            gender: string;
            age: string;
            education: string;
            termStart: string;
            termEnd: string;
            salary: string;
            shares: string;
            shareRatio: string;
            resume: string;
        }[];
        boardMembers: {
            name: string;
            position: string;
            gender: string;
            age: string;
            education: string;
            termStart: string;
            termEnd: string;
            salary: string;
            shares: string;
            shareRatio: string;
            resume: string;
            isIndependent: boolean;
        }[];
        supervisoryMembers: {
            name: string;
            position: string;
            gender: string;
            age: string;
            education: string;
            termStart: string;
            termEnd: string;
            salary: string;
            shares: string;
            shareRatio: string;
            resume: string;
        }[];
        boardSize: number;
        independentDirectorCount: number;
        supervisorySize: number;
        averageAge: number;
        averageSalary: string;
    } | null>;
    rawContent: import("vue").Ref<string, string>;
    loadingProgress: import("vue").Ref<number, number>;
    refresh: () => Promise<void>;
    hasData: import("vue").ComputedRef<boolean | "">;
    executivesCount: import("vue").ComputedRef<number>;
    boardMembersCount: import("vue").ComputedRef<number>;
    supervisoryMembersCount: import("vue").ComputedRef<number>;
    getPerformanceMetrics: () => Record<string, {
        average: number;
        count: number;
    }>;
    clearCache: () => void;
    cancelRequests: () => void;
};
export declare const executiveGovernanceUtils: {
    clearCache: () => void;
    getPerformanceMetrics: () => Record<string, {
        average: number;
        count: number;
    }>;
    cancelAllRequests: () => void;
};
