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
import { useHome } from '@/modules/user/composables/homeComposable'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'

// 使用组合式函数
const { t, stats } = useHome()
</script>

<style scoped>
.home {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4edf9 100%);
  min-height: 100vh;
}

.welcome-section {
  text-align: center;
  margin-bottom: 40px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.welcome-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 18px 18px 0 0;
}

.welcome-section h1 {
  font-size: 2.5rem;
  color: #2c3e50;
  margin-bottom: 16px;
  font-weight: 800;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  letter-spacing: 1px;
}

.welcome-section p {
  font-size: 1.2rem;
  color: #606266;
  max-width: 600px;
  margin: 0 auto;
  font-weight: 500;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.stat-card {
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  padding: 24px;
  text-align: center;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.stat-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
}

.stat-card h3 {
  margin: 0 0 16px 0;
  color: #909399;
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 2.2rem;
  font-weight: 800;
  color: #2c3e50;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  letter-spacing: -0.5px;
}

.quick-actions {
  margin-bottom: 40px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.quick-actions::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #67c23a, #67c23a);
  border-radius: 18px 18px 0 0;
}

.quick-actions h2 {
  margin-bottom: 24px;
  color: #2c3e50;
  font-size: 1.8rem;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.action-buttons {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.action-buttons .el-button {
  border-radius: 12px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.action-buttons .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.language-switcher-section {
  text-align: center;
  padding: 32px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.language-switcher-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #e6a23c, #e6a23c);
  border-radius: 18px 18px 0 0;
}

.language-switcher-section h3 {
  margin-bottom: 24px;
  color: #2c3e50;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 0.5px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .home {
    padding: 20px;
  }
  
  .welcome-section h1 {
    font-size: 2rem;
  }
  
  .welcome-section p {
    font-size: 1rem;
  }
  
  .stat-value {
    font-size: 1.8rem;
  }
  
  .action-buttons {
    gap: 12px;
  }
  
  .action-buttons .el-button {
    padding: 10px 20px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .home {
    padding: 16px;
  }
  
  .welcome-section {
    padding: 16px;
  }
  
  .welcome-section h1 {
    font-size: 1.8rem;
  }
  
  .stats-grid {
    gap: 16px;
  }
  
  .stat-card {
    padding: 20px;
  }
  
  .stat-value {
    font-size: 1.6rem;
  }
  
  .quick-actions {
    padding: 20px;
  }
  
  .action-buttons {
    gap: 10px;
  }
  
  .action-buttons .el-button {
    padding: 8px 16px;
    font-size: 13px;
  }
  
  .language-switcher-section {
    padding: 24px;
  }
  
  .language-switcher-section h3 {
    font-size: 1.3rem;
  }
}

</style>
