import { createI18n } from 'vue-i18n'
// 预加载通用导航与模块文案（静态导入，避免首屏缺词）
import zhNav from './locales/zh-CN/nav.json'
import enNav from './locales/en-US/nav.json'
import zhModules from './locales/zh-CN/modules.json'
import enModules from './locales/en-US/modules.json'

// 基础翻译资源
const baseMessages = {
  'zh-CN': {
    'nav.home': '首页',
    'nav.market': '市场数据',
    'nav.factors': '因子中心',
    'nav.strategy': '策略中心',
    'nav.backtest': '回测中心',
    'nav.portfolio': '组合优化',
    'nav.monitor': '系统监控',
    'nav.toolbox': '工具箱',
    'nav.docs': '文档中心',
    'nav.settings': '设置',
    'common.confirm': '确认',
    'common.cancel': '取消',
    'common.save': '保存',
    'common.delete': '删除',
    'common.edit': '编辑',
    'common.add': '添加',
    'common.search': '搜索',
    'common.refresh': '刷新',
    'common.loading': '加载中...',
    'common.success': '成功',
    'common.error': '错误',
    'common.warning': '警告',
    'common.info': '信息',
    'common.yes': '是',
    'common.no': '否',
    'common.ok': '确定',
    'common.close': '关闭',
    'common.back': '返回',
    'common.next': '下一步',
    'common.previous': '上一步',
    'action.run': '运行',
    'action.stop': '停止',
    'action.pause': '暂停',
    'action.resume': '恢复',
    'action.download': '下载',
    'action.upload': '上传',
    'action.export': '导出',
    'action.import': '导入',
    'action.submit': '提交',
    'action.reset': '重置',
    'action.clear': '清空',
    'status.running': '运行中',
    'status.stopped': '已停止',
    'status.paused': '已暂停',
    'status.error': '错误',
    'status.success': '成功',
    'status.pending': '等待中',
    'status.completed': '已完成',
    'status.failed': '失败',
    'time.today': '今天',
    'time.yesterday': '昨天',
    'time.thisWeek': '本周',
    'time.thisMonth': '本月',
    'time.thisYear': '今年',
    'time.custom': '自定义',
    'time.startDate': '开始日期',
    'time.endDate': '结束日期',
    'data.total': '总计',
    'data.page': '页',
    'data.items': '条',
    'data.noData': '暂无数据',
    'data.loading': '数据加载中...',
    'data.error': '数据加载失败',
    'data.empty': '暂无数据',
    'data.selectAll': '全选',
    'data.unselectAll': '取消全选',
    'chart.zoom': '缩放',
    'chart.pan': '平移',
    'chart.reset': '重置',
    'chart.download': '下载图表',
    'chart.fullscreen': '全屏显示',
    'chart.legend': '图例',
    'chart.dataZoom': '数据缩放',
    'settings.general': '常规设置',
    'settings.appearance': '外观设置',
    'settings.api': 'API 设置',
    'settings.language': '语言设置',
    'settings.about': '关于',
    'settings.theme': '主题',
    'settings.light': '浅色',
    'settings.dark': '深色',
    'settings.auto': '自动',
    'auth.login': '登录',
    'auth.logout': '退出登录',
    'auth.username': '用户名',
    'auth.password': '密码',
    'auth.remember': '记住我',
    'auth.forgotPassword': '忘记密码',
    'auth.register': '注册',
    'auth.loginSuccess': '登录成功',
    'auth.loginFailed': '登录失败',
    'auth.logoutSuccess': '退出成功',
    'validation.required': '此字段为必填项',
    'validation.email': '请输入有效的邮箱地址',
    'validation.minLength': '最少需要 {min} 个字符',
    'validation.maxLength': '最多允许 {max} 个字符',
    'validation.number': '请输入有效的数字',
    'validation.positive': '请输入正数',
    'validation.range': '值必须在 {min} 和 {max} 之间',
    'error.network': '网络错误，请检查网络连接',
    'error.server': '服务器错误，请稍后重试',
    'error.unauthorized': '未授权访问',
    'error.forbidden': '禁止访问',
    'error.notFound': '页面不存在',
    'error.timeout': '请求超时',
    'error.unknown': '未知错误'
  },
  'en-US': {
    'nav.home': 'Home',
    'nav.market': 'Market Data',
    'nav.factors': 'Factors',
    'nav.strategy': 'Strategy Center',
    'nav.backtest': 'Backtest',
    'nav.portfolio': 'Portfolio',
    'nav.monitor': 'Monitor',
    'nav.toolbox': 'Toolbox',
    'nav.docs': 'Documentation',
    'nav.settings': 'Settings',
    'common.confirm': 'Confirm',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.add': 'Add',
    'common.search': 'Search',
    'common.refresh': 'Refresh',
    'common.loading': 'Loading...',
    'common.success': 'Success',
    'common.error': 'Error',
    'common.warning': 'Warning',
    'common.info': 'Info',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.ok': 'OK',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'action.run': 'Run',
    'action.stop': 'Stop',
    'action.pause': 'Pause',
    'action.resume': 'Resume',
    'action.download': 'Download',
    'action.upload': 'Upload',
    'action.export': 'Export',
    'action.import': 'Import',
    'action.submit': 'Submit',
    'action.reset': 'Reset',
    'action.clear': 'Clear',
    'status.running': 'Running',
    'status.stopped': 'Stopped',
    'status.paused': 'Paused',
    'status.error': 'Error',
    'status.success': 'Success',
    'status.pending': 'Pending',
    'status.completed': 'Completed',
    'status.failed': 'Failed',
    'time.today': 'Today',
    'time.yesterday': 'Yesterday',
    'time.thisWeek': 'This Week',
    'time.thisMonth': 'This Month',
    'time.thisYear': 'This Year',
    'time.custom': 'Custom',
    'time.startDate': 'Start Date',
    'time.endDate': 'End Date',
    'data.total': 'Total',
    'data.page': 'Page',
    'data.items': 'Items',
    'data.noData': 'No Data',
    'data.loading': 'Loading Data...',
    'data.error': 'Failed to Load Data',
    'data.empty': 'No Data Available',
    'data.selectAll': 'Select All',
    'data.unselectAll': 'Unselect All',
    'chart.zoom': 'Zoom',
    'chart.pan': 'Pan',
    'chart.reset': 'Reset',
    'chart.download': 'Download Chart',
    'chart.fullscreen': 'Fullscreen',
    'chart.legend': 'Legend',
    'chart.dataZoom': 'Data Zoom',
    'settings.general': 'General',
    'settings.appearance': 'Appearance',
    'settings.api': 'API Settings',
    'settings.language': 'Language',
    'settings.about': 'About',
    'settings.theme': 'Theme',
    'settings.light': 'Light',
    'settings.dark': 'Dark',
    'settings.auto': 'Auto',
    'auth.login': 'Login',
    'auth.logout': 'Logout',
    'auth.username': 'Username',
    'auth.password': 'Password',
    'auth.remember': 'Remember Me',
    'auth.forgotPassword': 'Forgot Password',
    'auth.register': 'Register',
    'auth.loginSuccess': 'Login Successful',
    'auth.loginFailed': 'Login Failed',
    'auth.logoutSuccess': 'Logout Successful',
    'validation.required': 'This field is required',
    'validation.email': 'Please enter a valid email address',
    'validation.minLength': 'Minimum {min} characters required',
    'validation.maxLength': 'Maximum {max} characters allowed',
    'validation.number': 'Please enter a valid number',
    'validation.positive': 'Please enter a positive number',
    'validation.range': 'Value must be between {min} and {max}',
    'error.network': 'Network error, please check your connection',
    'error.server': 'Server error, please try again later',
    'error.unauthorized': 'Unauthorized access',
    'error.forbidden': 'Access forbidden',
    'error.notFound': 'Page not found',
    'error.timeout': 'Request timeout',
    'error.unknown': 'Unknown error'
  }
}

// 已加载的路由包追踪
const loadedRoutePacks = new Set<string>()

// 创建 i18n 实例
export const i18n = createI18n({
  legacy: false, // 使用 Composition API
  locale: 'zh-CN',
  fallbackLocale: 'en-US',
  messages: baseMessages,
  missingWarn: false,
  fallbackWarn: false
})

// 合并静态文案到全局 i18n
i18n.global.mergeLocaleMessage('zh-CN', { ...zhNav, ...zhModules })
i18n.global.mergeLocaleMessage('en-US', { ...enNav, ...enModules })

// 按路由分片加载翻译资源
export async function loadRouteMessages(routeName: string, locale: 'zh-CN' | 'en-US' = 'zh-CN') {
  const packKey = `${routeName}:${locale}`
  
  // 如果已经加载过，直接返回
  if (loadedRoutePacks.has(packKey)) {
    return
  }
  
  try {
    // 动态导入路由特定的翻译文件
    const module = await import(`./locales/${locale}/${routeName}.json`)
    const messages = module.default || module
    
    // 合并到全局 i18n 实例
    i18n.global.mergeLocaleMessage(locale, messages)
    
    // 标记为已加载
    loadedRoutePacks.add(packKey)
    
    // console.log(`✅ Loaded route messages for ${routeName} (${locale})`)
  } catch (error) {
    // console.warn(`⚠️ Failed to load route messages for ${routeName} (${locale}):`, error)
  }
}

// 预加载多个路由的翻译资源
export async function preloadRouteMessages(routeNames: string[], locale: 'zh-CN' | 'en-US' = 'zh-CN') {
  const promises = routeNames.map(routeName => loadRouteMessages(routeName, locale))
  await Promise.allSettled(promises)
}

// 切换语言
export async function setLocale(locale: 'zh-CN' | 'en-US') {
  i18n.global.locale.value = locale
  document.documentElement.lang = locale
  localStorage.setItem('tdx-locale', locale)
  
  // 重新加载已加载的路由包
  const currentLocale = getLocale()
  const reloadPromises = Array.from(loadedRoutePacks)
    .filter(packKey => packKey.endsWith(`:${currentLocale}`))
    .map(packKey => {
      const routeName = packKey.split(':')[0]
      return loadRouteMessages(routeName, locale)
    })
  
  await Promise.allSettled(reloadPromises)
}

// 获取当前语言
export function getLocale(): 'zh-CN' | 'en-US' {
  return i18n.global.locale.value as 'zh-CN' | 'en-US'
}

// 初始化语言设置
export async function initLocale() {
  const savedLocale = localStorage.getItem('tdx-locale') as 'zh-CN' | 'en-US'
  if (savedLocale && ['zh-CN', 'en-US'].includes(savedLocale)) {
    await setLocale(savedLocale)
  } else {
    // 根据浏览器语言自动选择
    const browserLocale = navigator.language
    if (browserLocale.startsWith('zh')) {
      await setLocale('zh-CN')
    } else {
      await setLocale('en-US')
    }
  }
}

// 获取已加载的路由包
export function getLoadedRoutePacks(): string[] {
  return Array.from(loadedRoutePacks)
}

// 清除已加载的路由包（用于测试或重置）
export function clearLoadedRoutePacks() {
  loadedRoutePacks.clear()
}

export default i18n
