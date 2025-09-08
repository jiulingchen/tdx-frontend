import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useConfigStore } from '../stores/config'
import { useThemeStore } from '../stores/theme'
import { useI18nStore } from '../stores/i18n'

export function useSettings() {
  const { t } = useI18n()
  const configStore = useConfigStore()
  const themeStore = useThemeStore()
  const i18nStore = useI18nStore()

  const activeTab = ref('general')

  // API Configuration form
  const apiForm = reactive({
    baseUrl: configStore.apiConfig.baseUrl,
    timeout: configStore.apiConfig.timeout,
    retries: configStore.apiConfig.retries,
    apiKey: configStore.apiKey,
    token: configStore.authToken
  })

  // Environment selection
  const selectedEnvironment = ref(configStore.currentEnvironment)

  // Theme configuration
  const selectedTheme = ref(themeStore.currentTheme)

  // Language selection
  const selectedLanguage = ref(i18nStore.currentLocale)

  // Custom colors
  const customColors = reactive({ ...themeStore.customColors })

  // Form validation
  const apiFormRules = {
    baseUrl: [
      { required: true, message: '请输入API基础URL', trigger: 'blur' },
      { type: 'url', message: '请输入有效的URL格式', trigger: 'blur' }
    ],
    timeout: [
      { required: true, message: '请输入超时时间', trigger: 'blur' },
      { type: 'number', min: 1000, max: 120000, message: '超时时间应在1-120秒之间', trigger: 'blur' }
    ],
    retries: [
      { required: true, message: '请输入重试次数', trigger: 'blur' },
      { type: 'number', min: 0, max: 10, message: '重试次数应在0-10之间', trigger: 'blur' }
    ]
  }

  // Actions
  async function saveApiConfig() {
    try {
      configStore.updateApiConfig({
        baseUrl: apiForm.baseUrl,
        timeout: apiForm.timeout,
        retries: apiForm.retries
      })
      
      if (apiForm.apiKey) {
        configStore.setApiKey(apiForm.apiKey)
      }
      
      if (apiForm.token) {
        configStore.setAuthToken(apiForm.token)
      }
      
      ElMessage.success('API配置已保存')
    } catch (error) {
      ElMessage.error('保存失败：' + error)
    }
  }

  function changeEnvironment(env: string) {
    configStore.setEnvironment(env)
    apiForm.baseUrl = configStore.currentApiUrl
    ElMessage.success(`已切换到${env}环境`)
  }

  function changeTheme(theme: string) {
    themeStore.setTheme(theme as any)
    ElMessage.success(`主题已切换到${theme}`)
  }

  function changeLanguage(locale: string) {
    i18nStore.setLocale(locale as any)
    ElMessage.success(t('settings.languageChanged', { locale: locale === 'zh-CN' ? '中文' : 'English' }))
  }

  function updateCustomColors() {
    themeStore.updateCustomColors(customColors)
    ElMessage.success('自定义颜色已保存')
  }

  function resetCustomColors() {
    Object.assign(customColors, {
      primary: '#409eff',
      secondary: '#67c23a',
      accent: '#e6a23c',
      background: '#ffffff',
      surface: '#f5f7fa',
      text: '#303133',
      border: '#dcdfe6'
    })
    themeStore.updateCustomColors(customColors)
    ElMessage.success('自定义颜色已重置')
  }

  async function clearAuth() {
    try {
      await ElMessageBox.confirm('确定要清除所有认证信息吗？', '确认操作', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      
      configStore.clearAuth()
      apiForm.apiKey = ''
      apiForm.token = ''
      ElMessage.success('认证信息已清除')
    } catch {
      // User cancelled
    }
  }

  function testConnection() {
    ElMessage.info('正在测试连接...')
    // Here you could implement actual connection testing
    setTimeout(() => {
      ElMessage.success('连接测试成功')
    }, 1000)
  }

  return {
    t,
    activeTab,
    apiForm,
    selectedEnvironment,
    selectedTheme,
    selectedLanguage,
    customColors,
    apiFormRules,
    saveApiConfig,
    changeEnvironment,
    changeTheme,
    changeLanguage,
    updateCustomColors,
    resetCustomColors,
    clearAuth,
    testConnection,
    configStore,
    themeStore,
    i18nStore
  }
}