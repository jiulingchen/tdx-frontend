import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// API Configuration
export interface ApiConfig {
  baseUrl: string
  timeout: number
  retries: number
}

// Environment Configuration
export interface Environment {
  name: string
  apiUrl: string
  description: string
}

export const useConfigStore = defineStore('config', () => {
  // API Configuration
  const apiConfig = ref<ApiConfig>({
    baseUrl: '', // 空字符串，让axios使用相对路径
    timeout: 30000,
    retries: 3
  })

  // Available environments
  const environments = ref<Environment[]>([
    {
      name: 'development',
      apiUrl: '', // 空字符串，使用默认的相对路径
      description: '本地开发环境'
    },
    {
      name: 'staging',
      apiUrl: 'https://staging-api.tdx-trading.com',
      description: '测试环境'
    },
    {
      name: 'production',
      apiUrl: 'https://api.tdx-trading.com',
      description: '生产环境'
    }
  ])

  // Current environment
  const currentEnvironment = ref<string>('development')

  // API Key and Token management
  const apiKey = ref<string>('')
  const authToken = ref<string>('')

  // Computed properties
  const currentApiUrl = computed(() => {
    const env = environments.value.find(e => e.name === currentEnvironment.value)
    // 返回空字符串，让axios使用相对路径
    return env?.apiUrl || ''
  })

  const isAuthenticated = computed(() => {
    return !!(apiKey.value || authToken.value)
  })

  // Actions
  function setEnvironment(envName: string) {
    const env = environments.value.find(e => e.name === envName)
    if (env) {
      currentEnvironment.value = envName
      // Save to localStorage
      localStorage.setItem('tdx-environment', envName)
    }
  }

  function setApiKey(key: string) {
    apiKey.value = key
    localStorage.setItem('tdx-api-key', key)
  }

  function setAuthToken(token: string) {
    authToken.value = token
    localStorage.setItem('tdx-auth-token', token)
  }

  function clearAuth() {
    apiKey.value = ''
    authToken.value = ''
    localStorage.removeItem('tdx-api-key')
    localStorage.removeItem('tdx-auth-token')
  }

  function updateApiConfig(config: Partial<ApiConfig>) {
    Object.assign(apiConfig.value, config)
    localStorage.setItem('tdx-api-config', JSON.stringify(apiConfig.value))
  }

  function loadFromStorage() {
    // Load environment
    const savedEnv = localStorage.getItem('tdx-environment')
    if (savedEnv) {
      setEnvironment(savedEnv)
    }

    // Load API key
    const savedApiKey = localStorage.getItem('tdx-api-key')
    if (savedApiKey) {
      apiKey.value = savedApiKey
    }

    // Load auth token
    const savedToken = localStorage.getItem('tdx-auth-token')
    if (savedToken) {
      authToken.value = savedToken
    }

    // Load API config
    const savedConfig = localStorage.getItem('tdx-api-config')
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig)
        Object.assign(apiConfig.value, config)
      } catch (e) {
        // console.warn('Failed to parse saved API config:', e)
      }
    }
  }

  // Initialize from storage
  loadFromStorage()

  return {
    // State
    apiConfig,
    environments,
    currentEnvironment,
    apiKey,
    authToken,
    
    // Computed
    currentApiUrl,
    isAuthenticated,
    
    // Actions
    setEnvironment,
    setApiKey,
    setAuthToken,
    clearAuth,
    updateApiConfig,
    loadFromStorage
  }
})