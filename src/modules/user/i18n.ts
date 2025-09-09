import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import { 
  loadRouteMessages, 
  setLocale as setI18nLocale, 
  getLocale, 
  preloadRouteMessages, 
  getLoadedRoutePacks, 
  clearLoadedRoutePacks 
} from "@/i18n";

type Locale = "zh-CN" | "en-US";

export const useI18nStore = defineStore("i18n", () => {
  const currentLocale = ref<Locale>("zh-CN");
  const availableLocales = ref<Locale[]>(["zh-CN", "en-US"]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // 设置语言
  const setLocale = async (locale: Locale) => {
    try {
      isLoading.value = true;
      error.value = null;
      
      await setI18nLocale(locale);
      currentLocale.value = locale;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to set locale';
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  // 加载路由消息
  const loadRouteMessagesForRoute = async (routeName: string) => {
    try {
      isLoading.value = true;
      error.value = null;
      
      await loadRouteMessages(routeName, currentLocale.value);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load route messages';
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  // 预加载多个路由
  const preloadRoutes = async (routeNames: string[]) => {
    try {
      isLoading.value = true;
      error.value = null;
      
      await preloadRouteMessages(routeNames, currentLocale.value);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to preload routes';
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  // 获取当前语言
  const getCurrentLocale = () => {
    return getLocale();
  };

  // 获取已加载的路由包
  const getLoadedPacks = () => {
    return getLoadedRoutePacks();
  };

  // 清除已加载的路由包
  const clearLoadedPacks = () => {
    clearLoadedRoutePacks();
  };

  // 初始化语言
  const initLocale = () => {
    const savedLocale = localStorage.getItem('tdx-locale') || 'zh-CN';
    if (availableLocales.value.includes(savedLocale as Locale)) {
      setLocale(savedLocale as Locale);
    }
  };

  // 获取翻译函数
  const getTranslation = () => {
    const { t } = useI18n();
    return t;
  };

  // 计算属性
  const currentMessages = computed(() => currentLocale.value);
  const fallbackMessages = computed(() => 'zh-CN' as Locale);

  return {
    // 状态
    currentLocale,
    availableLocales,
    isLoading,
    error,
    // 计算属性
    currentMessages,
    fallbackMessages,
    // 方法
    setLocale,
    loadRouteMessagesForRoute,
    preloadRoutes,
    getCurrentLocale,
    getLoadedPacks,
    clearLoadedPacks,
    initLocale,
    getTranslation
  };
}); 