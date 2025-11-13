<template>
  <div class="market-page factor-database-page">
    <PageHeader
      :title="$t('modules.factor_database.title')"
      :subtitle="$t('modules.factor_database.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 因子数据库列表 -->
      <el-card shadow="never" class="factor-database-card">
        <FactorDatabaseList
          :factors="paginatedFactors"
          :loading="loading"
          :keyword="keyword"
          :category="category"
          :status="status"
          :page="page"
          :page-size="pageSize"
          :total="filteredFactors.length"
          :classifications="classifications"
          @update:keyword="keyword = $event"
          @update:category="category = $event"
          @update:status="status = $event"
          @search="handleSearch"
          @refresh="handleRefresh"
          @view="handleViewFactor"
          @edit="handleEditFactor"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </el-card>
    </div>

    <!-- 因子详情抽屉 -->
    <FactorDatabaseDetail
      :factor="selectedFactor"
      :visible="detailVisible"
      @close="detailVisible = false"
      @edit="handleEditFactor"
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
import FactorDatabaseList from '@/components/Factor/FactorDatabaseList.vue'
import FactorDatabaseDetail from '@/components/Factor/FactorDatabaseDetail.vue'
import { useFactorDatabase } from '@/modules/factor/composables/useFactorDatabase'
import '@/assets/styles/components/Common/FactorDatabaseDataService.css'

const router = useRouter()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '因子明细' },
  { type: 'success' as const, text: '元数据管理' },
  { type: 'warning' as const, text: '版本控制' }
])

// 使用因子数据库组合式函数
const {
  loading,
  factors,
  classifications,
  selectedFactor,
  page,
  pageSize,
  total,
  keyword,
  category,
  status,
  filteredFactors,
  paginatedFactors,
  loadFactors,
  loadClassifications,
  loadFactorInfo,
  handlePageChange,
  handleSizeChange,
  handleSearch,
  handleCategoryChange,
  handleStatusChange
} = useFactorDatabase()

// 详情抽屉
const detailVisible = ref(false)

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
    loadClassifications(),
    loadFactors()
  ])
}

async function handleViewFactor(factor: any) {
  try {
    await loadFactorInfo(factor.name)
    detailVisible.value = true
  } catch (error: any) {
    // 错误已在 loadFactorInfo 中处理
    console.error('查看因子详情失败:', error)
  }
}

function handleEditFactor(factor: any) {
  // TODO: 实现编辑功能

  detailVisible.value = false
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  await Promise.all([
    loadClassifications(),
    loadFactors()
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
