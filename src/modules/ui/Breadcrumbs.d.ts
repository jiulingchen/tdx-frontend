import { type RouteLocationMatched } from 'vue-router';
export declare function useBreadcrumbs(): {
    crumbs: import("vue").ComputedRef<RouteLocationMatched[]>;
    getCrumbLabel: (m: RouteLocationMatched) => string;
};
