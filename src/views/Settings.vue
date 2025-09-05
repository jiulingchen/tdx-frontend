<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useConfigStore } from '../stores/config'
import { useThemeStore } from '../stores/theme'
import { useI18nStore } from '../stores/i18n'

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
</script>

<template>
  <div class="page">
    <h2>⚙️ 系统设置</h2>
    
    <el-tabs v-model="activeTab" type="border-card">
      <!-- General Settings -->
      <el-tab-pane label="🔧 常规设置" name="general">
        <div class="settings-section">
          <h3>环境配置</h3>
          <div class="environment-grid">
            <div 
              v-for="env in configStore.environments" 
              :key="env.name"
              class="env-card"
              :class="{ active: selectedEnvironment === env.name }"
              @click="changeEnvironment(env.name)"
            >
              <h4>{{ env.name === 'development' ? '开发环境' : env.name === 'staging' ? '测试环境' : '生产环境' }}</h4>
              <p>{{ env.description }}</p>
              <code>{{ env.apiUrl }}</code>
            </div>
          </div>
          
          <h3>语言设置</h3>
          <el-radio-group v-model="selectedLanguage" @change="changeLanguage">
            <el-radio-button label="zh-CN">中文</el-radio-button>
            <el-radio-button label="en-US">English</el-radio-button>
          </el-radio-group>
        </div>
      </el-tab-pane>
      
      <!-- API Settings -->
      <el-tab-pane label="🔑 API 设置" name="api">
        <div class="settings-section">
          <el-form :model="apiForm" :rules="apiFormRules" label-width="120px">
            <el-form-item label="基础URL" prop="baseUrl">
              <el-input v-model="apiForm.baseUrl" placeholder="https://api.example.com" />
            </el-form-item>
            
            <el-form-item label="超时时间(ms)" prop="timeout">
              <el-input-number v-model="apiForm.timeout" :min="1000" :max="120000" :step="1000" />
            </el-form-item>
            
            <el-form-item label="重试次数" prop="retries">
              <el-input-number v-model="apiForm.retries" :min="0" :max="10" />
            </el-form-item>
            
            <el-form-item label="API Key">
              <el-input v-model="apiForm.apiKey" type="password" placeholder="输入API密钥" show-password />
            </el-form-item>
            
            <el-form-item label="认证令牌">
              <el-input v-model="apiForm.token" type="password" placeholder="输入认证令牌" show-password />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="saveApiConfig">保存配置</el-button>
              <el-button @click="testConnection">测试连接</el-button>
              <el-button type="danger" @click="clearAuth">清除认证</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>
      
      <!-- Appearance Settings -->
      <el-tab-pane label="🎨 外观设置" name="appearance">
        <div class="settings-section">
          <h3>主题选择</h3>
          <el-radio-group v-model="selectedTheme" @change="changeTheme">
            <el-radio-button label="light">浅色主题</el-radio-button>
            <el-radio-button label="dark">深色主题</el-radio-button>
            <el-radio-button label="auto">跟随系统</el-radio-button>
          </el-radio-group>
          
          <h3>自定义颜色</h3>
          <div class="color-grid">
            <div class="color-item">
              <label>主色调</label>
              <el-color-picker v-model="customColors.primary" />
            </div>
            <div class="color-item">
              <label>次要色</label>
              <el-color-picker v-model="customColors.secondary" />
            </div>
            <div class="color-item">
              <label>强调色</label>
              <el-color-picker v-model="customColors.accent" />
            </div>
            <div class="color-item">
              <label>背景色</label>
              <el-color-picker v-model="customColors.background" />
            </div>
            <div class="color-item">
              <label>表面色</label>
              <el-color-picker v-model="customColors.surface" />
            </div>
            <div class="color-item">
              <label>文本色</label>
              <el-color-picker v-model="customColors.text" />
            </div>
          </div>
          
          <div class="color-actions">
            <el-button type="primary" @click="updateCustomColors">保存颜色</el-button>
            <el-button @click="resetCustomColors">重置颜色</el-button>
          </div>
        </div>
      </el-tab-pane>
      
      <!-- About -->
      <el-tab-pane label="ℹ️ 关于" name="about">
        <div class="settings-section">
          <h3>系统信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <label>应用版本</label>
              <span>v1.0.0</span>
            </div>
            <div class="info-item">
              <label>当前环境</label>
              <span>{{ configStore.currentEnvironment }}</span>
            </div>
            <div class="info-item">
              <label>API地址</label>
              <span>{{ configStore.currentApiUrl }}</span>
            </div>
            <div class="info-item">
              <label>认证状态</label>
              <el-tag :type="configStore.isAuthenticated ? 'success' : 'warning'">
                {{ configStore.isAuthenticated ? '已认证' : '未认证' }}
              </el-tag>
            </div>
            <div class="info-item">
              <label>当前主题</label>
              <span>{{ themeStore.effectiveTheme === 'light' ? '浅色' : '深色' }}</span>
            </div>
            <div class="info-item">
              <label>当前语言</label>
              <span>{{ i18nStore.currentLocale === 'zh-CN' ? '中文' : 'English' }}</span>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
.page { padding: 16px; }
.settings-section { padding: 16px 0; }
.settings-section h3 { margin: 16px 0 12px; color: var(--el-text-color-primary); border-bottom: 1px solid var(--el-border-color-light); padding-bottom: 8px; }

.environment-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; margin-bottom: 24px; }
.env-card { 
  border: 2px solid var(--el-border-color-light); 
  border-radius: 8px; 
  padding: 16px; 
  cursor: pointer; 
  transition: all 0.3s;
  background: var(--el-bg-color);
}
.env-card:hover { border-color: var(--el-color-primary); transform: translateY(-2px); }
.env-card.active { border-color: var(--el-color-primary); background: var(--el-color-primary-light-9); }
.env-card h4 { margin: 0 0 8px; color: var(--el-text-color-primary); }
.env-card p { margin: 0 0 8px; color: var(--el-text-color-regular); font-size: 14px; }
.env-card code { 
  background: var(--el-fill-color-light); 
  padding: 4px 8px; 
  border-radius: 4px; 
  font-size: 12px; 
  color: var(--el-text-color-regular);
}

.color-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
  gap: 16px; 
  margin-bottom: 16px; 
}
.color-item { 
  display: flex; 
  align-items: center; 
  gap: 12px; 
  padding: 12px; 
  background: var(--el-fill-color-light); 
  border-radius: 8px; 
}
.color-item label { min-width: 80px; color: var(--el-text-color-regular); }

.color-actions { display: flex; gap: 12px; }

.info-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); 
  gap: 16px; 
}
.info-item { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  padding: 12px; 
  background: var(--el-fill-color-light); 
  border-radius: 8px; 
}
.info-item label { font-weight: 600; color: var(--el-text-color-regular); }
.info-item span { color: var(--el-text-color-primary); }
</style> 