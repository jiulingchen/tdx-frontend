<template>
  <div class="home">
    <div class="welcome-section">
      <h1>{{ t('home.welcome') }}</h1>
      <p>{{ t('home.description') }}</p>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <h3>{{ t('home.totalStrategies') }}</h3>
        <div class="stat-value">{{ stats.strategies }}</div>
      </div>
      <div class="stat-card">
        <h3>{{ t('home.activeStrategies') }}</h3>
        <div class="stat-value">{{ stats.activeStrategies }}</div>
      </div>
      <div class="stat-card">
        <h3>{{ t('home.totalReturns') }}</h3>
        <div class="stat-value">{{ stats.totalReturns }}%</div>
      </div>
      <div class="stat-card">
        <h3>{{ t('home.systemStatus') }}</h3>
        <div class="stat-value">{{ t('home.statusOnline') }}</div>
      </div>
    </div>

    <div class="quick-actions">
      <h2>{{ t('home.quickActions') }}</h2>
      <div class="action-buttons">
        <el-button type="primary" @click="$router.push('/strategy')">
          {{ t('home.createStrategy') }}
        </el-button>
        <el-button @click="$router.push('/market')">
          {{ t('home.viewMarket') }}
        </el-button>
        <el-button @click="$router.push('/backtest')">
          {{ t('home.runBacktest') }}
        </el-button>
        <el-button @click="$router.push('/docs')">
          {{ t('home.viewDocs') }}
        </el-button>
      </div>
    </div>

    <div class="language-switcher-section">
      <h3>{{ t('home.currentLanguage') }}</h3>
      <LanguageSwitcher />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useI18nStore } from '../stores/i18n'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'

const { t } = useI18n()
const i18nStore = useI18nStore()

const stats = ref({
  strategies: 12,
  activeStrategies: 8,
  totalReturns: 15.6,
  systemStatus: 'online'
})

onMounted(() => {
  // 加载路由特定的翻译
  i18nStore.loadRouteMessagesForRoute('home')
})
</script>

<style scoped>
.home {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-section {
  text-align: center;
  margin-bottom: 40px;
}

.welcome-section h1 {
  font-size: 2.5rem;
  color: var(--el-color-primary);
  margin-bottom: 16px;
}

.welcome-section p {
  font-size: 1.2rem;
  color: var(--el-text-color-regular);
  max-width: 600px;
  margin: 0 auto;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  padding: 24px;
  text-align: center;
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-card h3 {
  margin: 0 0 12px 0;
  color: var(--el-text-color-regular);
  font-size: 1rem;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: var(--el-color-primary);
}

.quick-actions {
  margin-bottom: 40px;
}

.quick-actions h2 {
  margin-bottom: 20px;
  color: var(--el-text-color-primary);
}

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.language-switcher-section {
  text-align: center;
  padding: 20px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.language-switcher-section h3 {
  margin-bottom: 16px;
  color: var(--el-text-color-regular);
}
</style>
