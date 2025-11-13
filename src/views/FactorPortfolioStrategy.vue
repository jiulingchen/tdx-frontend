<template>
  <div class="market-page factor-portfolio-strategy-page">
    <PageHeader
      :title="$t('modules.factor_portfolio_strategy.title')"
      :subtitle="$t('modules.factor_portfolio_strategy.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 因子组合策略列表 -->
      <el-card shadow="never" class="portfolio-strategy-card">
        <PortfolioStrategyList
          :strategies="paginatedStrategies"
          :loading="loading"
          :keyword="keyword"
          :status-filter="statusFilter"
          :page="page"
          :page-size="pageSize"
          :total="filteredStrategies.length"
          @update:keyword="keyword = $event"
          @update:statusFilter="statusFilter = $event"
          @search="handleSearch"
          @refresh="handleRefresh"
          @create="handleCreate"
          @view="handleView"
          @edit="handleEdit"
          @delete="handleDelete"
          @optimize="handleOptimize"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>

    <!-- 策略配置对话框 -->
    <PortfolioStrategyConfigDialog
      :visible="configDialogVisible"
      :strategy="editingStrategy"
      :factors="factors"
      @close="configDialogVisible = false"
      @submit="handleSaveStrategy"
    />

    <!-- 策略详情抽屉 -->
    <PortfolioStrategyDetailDrawer
      :visible="detailDrawerVisible"
      :strategy="selectedStrategy"
      :optimization-result="optimizationResult"
      @close="detailDrawerVisible = false"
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import PortfolioStrategyList from '@/components/Factor/PortfolioStrategyList.vue'
import PortfolioStrategyConfigDialog from '@/components/Factor/PortfolioStrategyConfigDialog.vue'
import PortfolioStrategyDetailDrawer from '@/components/Factor/PortfolioStrategyDetailDrawer.vue'
import { useFactorPortfolioStrategy, type PortfolioStrategyConfig, type FactorPortfolioStrategy } from '@/modules/factor/composables/useFactorPortfolioStrategy'
import '@/assets/styles/components/Common/FactorPortfolioStrategyDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '多因子组合' },
  { type: 'success' as const, text: '权重优化' },
  { type: 'warning' as const, text: '风险控制' }
])

// 使用因子组合策略组合式函数
const {
  loading,
  factors,
  strategies,
  selectedStrategy,
  optimizationResult,
  keyword,
  statusFilter,
  page,
  pageSize,
  total,
  filteredStrategies,
  paginatedStrategies,
  loadFactors,
  loadStrategies,
  createStrategy,
  updateStrategy,
  deleteStrategy,
  getStrategyDetail,
  optimizeStrategy,
  handlePageChange,
  handleSizeChange,
  handleSearch
} = useFactorPortfolioStrategy()

// 配置对话框
const configDialogVisible = ref(false)
const editingStrategy = ref<FactorPortfolioStrategy | null>(null)

// 详情抽屉
const detailDrawerVisible = ref(false)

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

async function handleRefresh() {
  await Promise.all([
    loadFactors(),
    loadStrategies()
  ])
}

function handleCreate() {
  editingStrategy.value = null
  configDialogVisible.value = true
}

async function handleView(strategy: FactorPortfolioStrategy) {
  try {
    await getStrategyDetail(strategy.id)
    detailDrawerVisible.value = true
  } catch (error: any) {
    // 错误已在 getStrategyDetail 中处理
    console.error('查看策略详情失败:', error)
  }
}

function handleEdit(strategy: FactorPortfolioStrategy) {
  editingStrategy.value = strategy
  configDialogVisible.value = true
}

async function handleDelete(strategy: FactorPortfolioStrategy) {
  try {
    await ElMessageBox.confirm(
      `确定要删除策略 "${strategy.name}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteStrategy(strategy.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在 deleteStrategy 中处理
      console.error('删除策略失败:', error)
    }
  }
}

async function handleOptimize(strategy: FactorPortfolioStrategy) {
  try {
    await ElMessageBox.confirm(
      `确定要优化策略 "${strategy.name}" 吗？`,
      '确认优化',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    await optimizeStrategy(strategy.id)
    // 优化后显示详情
    await getStrategyDetail(strategy.id)
    detailDrawerVisible.value = true
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在 optimizeStrategy 中处理
      console.error('优化策略失败:', error)
    }
  }
}

async function handleSaveStrategy(config: PortfolioStrategyConfig) {
  try {
    if (editingStrategy.value) {
      // 更新策略
      await updateStrategy(editingStrategy.value.id, config)
    } else {
      // 创建策略
      await createStrategy(config)
    }
    configDialogVisible.value = false
    editingStrategy.value = null
  } catch (error: any) {
    // 错误已在 createStrategy/updateStrategy 中处理
    console.error('保存策略失败:', error)
  }
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadFactors(),
    loadStrategies()
  ])
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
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
