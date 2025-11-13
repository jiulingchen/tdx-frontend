<template>
  <div class="market-page adaptive-model-page">
    <PageHeader
      :title="$t('modules.adaptive_model.title')"
      :subtitle="$t('modules.adaptive_model.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 自适应模型列表 -->
      <el-card shadow="never" class="adaptive-model-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">自适应模型列表</span>
            <el-button type="primary" :icon="Plus" @click="handleCreateModel">
              新建模型
            </el-button>
          </div>
        </template>
        <AdaptiveModelList
          :models="paginatedModels"
          :loading="loading"
          :keyword="keyword"
          :status-filter="statusFilter"
          :page="page"
          :page-size="pageSize"
          :total="filteredModels.length"
          @update:keyword="keyword = $event"
          @update:statusFilter="statusFilter = $event"
          @search="handleSearch"
          @refresh="handleRefresh"
          @view="handleViewModel"
          @update="handleUpdateModel"
          @trigger-update="handleTriggerUpdate"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>

    <!-- 模型详情抽屉 -->
    <AdaptiveModelDetail
      :model="selectedModel"
      :visible="detailVisible"
      @close="detailVisible = false"
      @update="handleUpdateModel"
      @trigger-update="handleTriggerUpdate"
    />

    <!-- 模型配置对话框 -->
    <AdaptiveModelConfigDialog
      :visible="configDialogVisible"
      :factors="factors"
      :model="editingModel"
      @close="configDialogVisible = false"
      @submit="handleSubmitConfig"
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
import { CaretTop, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { PageHeader } from '@/components/Common/PageHeader'
import AdaptiveModelList from '@/components/Factor/AdaptiveModelList.vue'
import AdaptiveModelDetail from '@/components/Factor/AdaptiveModelDetail.vue'
import AdaptiveModelConfigDialog from '@/components/Factor/AdaptiveModelConfigDialog.vue'
import { useAdaptiveModel, type AdaptiveModelConfig, type AdaptiveModel } from '@/modules/factor/composables/useAdaptiveModel'
import '@/assets/styles/components/Common/AdaptiveModelDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '市场状态感知' },
  { type: 'success' as const, text: '权重自适应' },
  { type: 'warning' as const, text: '参数更新' }
])

// 使用自适应因子模型组合式函数
const {
  loading,
  factors,
  models,
  selectedModel,
  keyword,
  statusFilter,
  page,
  pageSize,
  total,
  filteredModels,
  paginatedModels,
  loadFactors,
  loadModels,
  getModel,
  createModel,
  updateModel,
  triggerUpdate,
  handlePageChange,
  handleSizeChange,
  handleSearch
} = useAdaptiveModel()

// 详情抽屉
const detailVisible = ref(false)
const configDialogVisible = ref(false)
const editingModel = ref<AdaptiveModel | null>(null)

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
    loadModels()
  ])
}

async function handleViewModel(model: AdaptiveModel) {
  try {
    await getModel(model.id)
    detailVisible.value = true
  } catch (error: any) {
    // 错误已在 getModel 中处理
    console.error('查看模型详情失败:', error)
  }
}

function handleCreateModel() {
  editingModel.value = null
  configDialogVisible.value = true
}

async function handleUpdateModel(model: AdaptiveModel) {
  editingModel.value = model
  configDialogVisible.value = true
  detailVisible.value = false
}

async function handleSubmitConfig(config: AdaptiveModelConfig) {
  try {
    if (editingModel.value) {
      await updateModel(editingModel.value.id, config)
    } else {
      await createModel(config)
    }
    configDialogVisible.value = false
    editingModel.value = null
    ElMessage.success(editingModel.value ? '模型已更新' : '模型已创建')
  } catch (error: any) {
    // 错误已在 createModel/updateModel 中处理
    console.error('保存模型配置失败:', error)
  }
}

async function handleTriggerUpdate(model: AdaptiveModel) {
  try {
    await triggerUpdate(model.id)
    ElMessage.success('模型更新已触发')
  } catch (error: any) {
    // 错误已在 triggerUpdate 中处理
    console.error('触发模型更新失败:', error)
  }
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadFactors(),
    loadModels()
  ])
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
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

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
