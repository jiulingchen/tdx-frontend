<script setup lang="ts">
import {useSettings} from '@/modules/user/composables/settingsComposable'
import '@/assets/styles/views/Settings.css'

// 使用组合式函数
const {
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
} = useSettings()
</script>

<template>
  <div class="settings-page">
    <h2 class="page-title">⚙️ 系统设置</h2>

    <el-tabs v-model="activeTab" type="border-card" class="settings-tabs">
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
          <el-radio-group v-model="selectedLanguage" @change="changeLanguage" class="language-selector">
            <el-radio-button label="zh-CN">中文</el-radio-button>
            <el-radio-button label="en-US">English</el-radio-button>
          </el-radio-group>
        </div>
      </el-tab-pane>

      <!-- API Settings -->
      <el-tab-pane label="🔑 API 设置" name="api">
        <div class="settings-section">
          <el-form :model="apiForm" :rules="apiFormRules" label-width="120px" class="api-form">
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

            <el-form-item class="form-actions">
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
          <el-radio-group v-model="selectedTheme" @change="changeTheme" class="theme-selector">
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
