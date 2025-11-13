<template>
  <div class="market-page strategy-management-page">
    <PageHeader
      :title="$t('modules.strategy.title')"
      :subtitle="$t('modules.strategy.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 统计信息 -->
      <el-row :gutter="20" class="stats-row">
        <el-col :span="24" :md="6">
          <el-card shadow="never" class="stat-card">
            <div class="stat-content">
              <div class="stat-label">策略总数</div>
              <div class="stat-value">{{ items.length }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="24" :md="6">
          <el-card shadow="never" class="stat-card">
            <div class="stat-content">
              <div class="stat-label">内置策略</div>
              <div class="stat-value">{{ items.filter(s => s.is_builtin).length }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="24" :md="6">
          <el-card shadow="never" class="stat-card">
            <div class="stat-content">
              <div class="stat-label">自定义策略</div>
              <div class="stat-value">{{ items.filter(s => !s.is_builtin).length }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="24" :md="6">
          <el-card shadow="never" class="stat-card">
            <div class="stat-content">
              <div class="stat-label">当前筛选</div>
              <div class="stat-value">{{ displayItems.length }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 错误提示 -->
      <el-alert
        v-if="error"
        :title="error"
        type="error"
        show-icon
        :closable="true"
        @close="clearError"
        style="margin-bottom: 20px"
      />

      <!-- 策略列表 -->
      <el-card shadow="never" class="strategy-card">
        <StrategyListTable
          :items="displayItems"
          :loading="loading"
          :keyword="keyword"
          @update:keyword="(v: string) => keyword = v"
          @edit="openEdit"
          @run="handleRunClick"
          @reload="reloadModels"
        />
      </el-card>
    </div>

    <!-- 策略参数编辑抽屉 -->
    <StrategyEditDrawer
      :visible="!!selected"
      :strategy="selected"
      :model-value="paramsModel"
      :running="running"
      @update:modelValue="(v: any) => paramsModel = v"
      @close="closeEdit"
      @submit="submitRun"
    />

    <!-- 回到顶部按钮 -->
    <transition name="fade">
      <div v-show="showBackTop" class="back-top" @click="scrollToTop">
        <el-icon class="back-top-icon"><CaretTop /></el-icon>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CaretTop } from '@element-plus/icons-vue'
import { PageHeader } from '@/components/Common/PageHeader'
import StrategyListTable from '@/components/Strategy/StrategyListTable.vue'
import StrategyEditDrawer from '@/components/Strategy/StrategyEditDrawer.vue'
import { useStrategyManagement } from '@/modules/strategy/composables/strategyManagementComposable'
import '@/assets/styles/components/Common/StrategyDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '策略管理' },
  { type: 'success' as const, text: '参数配置' },
  { type: 'warning' as const, text: '执行回测' }
])

// 使用策略管理组合式函数
const {
  loading,
  error,
  items,
  keyword,
  filteredItems,
  selected,
  paramsModel,
  running,
  fetchAll,
  openEdit,
  closeEdit,
  runStrategy,
  reloadModels,
  clearError
} = useStrategyManagement()

const displayItems = computed(() => filteredItems.value)

// 回到顶部
const showBackTop = ref(false)

const handleScroll = () => {
  showBackTop.value = window.scrollY > 300
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goBack = () => {
  router.back()
}

async function handleRunClick(item: any) {
  openEdit(item)
}

async function submitRun() {
  if (!selected.value) return
  await runStrategy({
    model_name: selected.value.name,
    symbols: [],
    market: 'cn',
    params: paramsModel.value
  })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  fetchAll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.strategy-card {
  border-radius: 12px;
}

/* 回到顶部按钮样式 */
.back-top {
  position: fixed;
  right: 30px;
  bottom: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 1000;
}

.back-top:hover {
  transform: translateY(-2px);
}

.back-top-icon {
  color: white;
  font-size: 20px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .back-top {
    right: 20px;
    bottom: 20px;
    width: 45px;
    height: 45px;
  }
  
  .back-top-icon {
    font-size: 18px;
  }
}
</style>
