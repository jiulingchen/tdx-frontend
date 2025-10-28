export type Theme = 'light' | 'dark' | 'auto';
export interface ThemeConfig {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    border: string;
}
export declare const useThemeStore: import("pinia").StoreDefinition<"theme", Pick<{
    currentTheme: import("vue").Ref<Theme, Theme>;
    customColors: import("vue").Ref<{
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        border: string;
    }, ThemeConfig | {
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        border: string;
    }>;
    themes: import("vue").Ref<Theme[], Theme[]>;
    effectiveTheme: import("vue").ComputedRef<"light" | "dark">;
    isDark: import("vue").ComputedRef<boolean>;
    themeVariables: import("vue").ComputedRef<{
        '--el-bg-color': string;
        '--el-bg-color-page': string;
        '--el-text-color-primary': string;
        '--el-text-color-regular': string;
        '--el-border-color': string;
        '--el-border-color-light': string;
        '--el-fill-color': string;
        '--el-fill-color-light': string;
    }>;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
    applyTheme: () => void;
    updateCustomColors: (colors: Partial<ThemeConfig>) => void;
    loadFromStorage: () => void;
}, "currentTheme" | "customColors" | "themes">, Pick<{
    currentTheme: import("vue").Ref<Theme, Theme>;
    customColors: import("vue").Ref<{
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        border: string;
    }, ThemeConfig | {
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        border: string;
    }>;
    themes: import("vue").Ref<Theme[], Theme[]>;
    effectiveTheme: import("vue").ComputedRef<"light" | "dark">;
    isDark: import("vue").ComputedRef<boolean>;
    themeVariables: import("vue").ComputedRef<{
        '--el-bg-color': string;
        '--el-bg-color-page': string;
        '--el-text-color-primary': string;
        '--el-text-color-regular': string;
        '--el-border-color': string;
        '--el-border-color-light': string;
        '--el-fill-color': string;
        '--el-fill-color-light': string;
    }>;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
    applyTheme: () => void;
    updateCustomColors: (colors: Partial<ThemeConfig>) => void;
    loadFromStorage: () => void;
}, "effectiveTheme" | "isDark" | "themeVariables">, Pick<{
    currentTheme: import("vue").Ref<Theme, Theme>;
    customColors: import("vue").Ref<{
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        border: string;
    }, ThemeConfig | {
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        border: string;
    }>;
    themes: import("vue").Ref<Theme[], Theme[]>;
    effectiveTheme: import("vue").ComputedRef<"light" | "dark">;
    isDark: import("vue").ComputedRef<boolean>;
    themeVariables: import("vue").ComputedRef<{
        '--el-bg-color': string;
        '--el-bg-color-page': string;
        '--el-text-color-primary': string;
        '--el-text-color-regular': string;
        '--el-border-color': string;
        '--el-border-color-light': string;
        '--el-fill-color': string;
        '--el-fill-color-light': string;
    }>;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
    applyTheme: () => void;
    updateCustomColors: (colors: Partial<ThemeConfig>) => void;
    loadFromStorage: () => void;
}, "loadFromStorage" | "setTheme" | "toggleTheme" | "applyTheme" | "updateCustomColors">>;
