export interface NavigationItem {
    key: string;
    label: string;
    icon?: string;
    path?: string;
    children?: NavigationItem[];
    requiresAuth?: boolean;
}
export interface NavigationLayer {
    key: string;
    label: string;
    items: NavigationItem[];
}
export type NavigationStructure = NavigationLayer[];
