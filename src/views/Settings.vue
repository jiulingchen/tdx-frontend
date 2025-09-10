<script setup lang="ts">
import { useSettings } from '@/modules/user/composables/settingsComposable'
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

<style scoped>
.settings-page {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4edf9 100%);
  min-height: 100vh;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  color: #2c3e50;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: relative;
  padding-bottom: 12px;
  letter-spacing: 1px;
  margin-bottom: 24px;
}

.page-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.4);
}

.settings-tabs {
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
}

.settings-section {
  padding: 24px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  margin-bottom: 24px;
}

.settings-section h3 {
  margin: 0 0 20px 0;
  color: #2c3e50;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.5px;
  position: relative;
  padding-bottom: 12px;
}

.settings-section h3::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 40px;
  height: 3px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 2px;
}

.environment-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.env-card {
  border: 2px solid rgba(228, 231, 237, 0.8);
  border-radius: 18px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.92);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
}

.env-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.env-card:hover {
  border-color: #409eff;
  transform: translateY(-6px);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
}

.env-card.active {
  border-color: #409eff;
  background: rgba(64, 158, 255, 0.05);
}

.env-card.active::before {
  background: linear-gradient(90deg, #409eff, #67c23a);
}

.env-card h4 {
  margin: 0 0 12px;
  color: #2c3e50;
  font-size: 18px;
  font-weight: 700;
}

.env-card p {
  margin: 0 0 16px;
  color: #606266;
  font-size: 14px;
  line-height: 1.5;
}

.env-card code {
  background: rgba(228, 231, 237, 0.5);
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  color: #606266;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.language-selector,
.theme-selector {
  margin-bottom: 32px;
}

.color-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
}

.color-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(228, 231, 237, 0.3);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.color-item:hover {
  background: rgba(228, 231, 237, 0.5);
  transform: translateY(-2px);
}

.color-item label {
  min-width: 80px;
  color: #606266;
  font-weight: 600;
}

.color-actions {
  display: flex;
  gap: 16px;
  margin-top: 24px;
}

.api-form .el-form-item {
  margin-bottom: 24px;
}

.form-actions {
  margin-top: 32px;
  display: flex;
  gap: 16px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: rgba(228, 231, 237, 0.3);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.info-item:hover {
  background: rgba(228, 231, 237, 0.5);
  transform: translateY(-2px);
}

.info-item label {
  font-weight: 700;
  color: #606266;
  font-size: 15px;
}

.info-item span {
  color: #2c3e50;
  font-weight: 600;
  font-size: 15px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .settings-page {
    padding: 20px;
  }
  
  .page-title {
    font-size: 26px;
  }
  
  .settings-section {
    padding: 20px;
  }
  
  .settings-section h3 {
    font-size: 18px;
  }
  
  .environment-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .env-card {
    padding: 20px;
  }
  
  .color-grid {
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 20px;
  }
  
  .color-item {
    padding: 14px;
    gap: 12px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .info-item {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .settings-page {
    padding: 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .settings-section {
    padding: 16px;
  }
  
  .settings-section h3 {
    font-size: 17px;
  }
  
  .env-card {
    padding: 16px;
  }
  
  .env-card h4 {
    font-size: 16px;
  }
  
  .color-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .color-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 12px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .form-actions .el-button {
    width: 100%;
  }
}
</style>