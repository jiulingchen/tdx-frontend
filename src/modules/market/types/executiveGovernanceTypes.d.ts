/**
 * 高层治理相关类型定义
 */
import type { Ref, ComputedRef } from 'vue';
export interface ExecutiveInfo {
    /** 姓名 */
    name: string;
    /** 职务 */
    position: string;
    /** 性别 */
    gender: string;
    /** 年龄 */
    age: string;
    /** 学历 */
    education: string;
    /** 任期开始时间 */
    termStart: string;
    /** 任期结束时间 */
    termEnd: string;
    /** 薪酬 */
    salary: string;
    /** 持股数量 */
    shares: string;
    /** 持股比例 */
    shareRatio: string;
    /** 简历 */
    resume: string;
}
export interface BoardMember {
    /** 姓名 */
    name: string;
    /** 职务 */
    position: string;
    /** 性别 */
    gender: string;
    /** 年龄 */
    age: string;
    /** 学历 */
    education: string;
    /** 任期开始时间 */
    termStart: string;
    /** 任期结束时间 */
    termEnd: string;
    /** 薪酬 */
    salary: string;
    /** 持股数量 */
    shares: string;
    /** 持股比例 */
    shareRatio: string;
    /** 简历 */
    resume: string;
    /** 是否独立董事 */
    isIndependent: boolean;
}
export interface SupervisoryMember {
    /** 姓名 */
    name: string;
    /** 职务 */
    position: string;
    /** 性别 */
    gender: string;
    /** 年龄 */
    age: string;
    /** 学历 */
    education: string;
    /** 任期开始时间 */
    termStart: string;
    /** 任期结束时间 */
    termEnd: string;
    /** 薪酬 */
    salary: string;
    /** 持股数量 */
    shares: string;
    /** 持股比例 */
    shareRatio: string;
    /** 简历 */
    resume: string;
}
export interface ExecutiveGovernanceData {
    /** 股票代码 */
    symbol: string;
    /** 公司名称 */
    companyName: string;
    /** 更新日期 */
    updateDate: string;
    /** 高管信息 */
    executives: ExecutiveInfo[];
    /** 董事会成员 */
    boardMembers: BoardMember[];
    /** 监事会成员 */
    supervisoryMembers: SupervisoryMember[];
    /** 董事会规模 */
    boardSize: number;
    /** 独立董事数量 */
    independentDirectorCount: number;
    /** 监事会规模 */
    supervisorySize: number;
    /** 高管平均年龄 */
    averageAge: number;
    /** 高管平均薪酬 */
    averageSalary: string;
}
export interface ExecutiveGovernanceResponse {
    /** 原始内容 */
    content: string;
    /** 解析后的数据 */
    data?: ExecutiveGovernanceData;
}
export interface ExecutiveGovernanceSectionProps {
    /** 股票代码 */
    symbol: string;
    /** 市场 */
    market: 'SH' | 'SZ';
    /** 数据限制 */
    limit?: number;
}
export interface ExecutiveGovernanceSectionData {
    /** 加载状态 */
    loading: Ref<boolean>;
    /** 错误信息 */
    error: Ref<string | null>;
    /** 高层治理数据 */
    data: Ref<ExecutiveGovernanceData | null>;
    /** 原始内容 */
    rawContent: Ref<string>;
    /** 加载进度 */
    loadingProgress: Ref<number>;
    /** 是否有数据 */
    hasData: ComputedRef<boolean>;
    /** 高管数量 */
    executivesCount: ComputedRef<number>;
    /** 董事会成员数量 */
    boardMembersCount: ComputedRef<number>;
    /** 监事会成员数量 */
    supervisoryMembersCount: ComputedRef<number>;
    /** 刷新数据 */
    refresh: () => Promise<void>;
    /** 获取性能指标 */
    getPerformanceMetrics: () => Record<string, {
        average: number;
        count: number;
    }>;
    /** 清除缓存 */
    clearCache: () => void;
    /** 取消请求 */
    cancelRequests: () => void;
}
