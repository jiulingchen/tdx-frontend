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
import {useHome} from '@/modules/user/composables/homeComposable'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'
import '@/assets/styles/views/Home.css'

// 使用组合式函数
const { t, stats } = useHome()
</script>
