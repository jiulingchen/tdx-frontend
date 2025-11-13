<template>
  <div class="market-page system-management-page">
    <PageHeader
      :title="$t('modules.system.title')"
      :subtitle="$t('modules.system.description')"
      :tags="headerTags"
      @back="goBack"
    />

    <div class="market-content">
      <!-- 标签页导航 -->
      <el-card shadow="never" class="system-tabs-card">
        <el-tabs v-model="activeKey" class="system-tabs" @tab-change="handleTabChange">
          <el-tab-pane label="用户管理" name="users" />
          <el-tab-pane label="角色管理" name="roles" />
          <el-tab-pane label="权限管理" name="permissions" />
          <el-tab-pane label="菜单管理" name="menus" />
          <el-tab-pane label="审计日志" name="audit-logs" />
          <el-tab-pane label="配置管理" name="config" />
        </el-tabs>
      </el-card>

      <!-- 内容区域 -->
      <el-card shadow="never" class="system-content-card">
        <router-view />
      </el-card>
    </div>

    <!-- 回到顶部按钮 -->
    <transition name="fade">
      <div v-show="showBackTop" class="back-top" @click="scrollToTop">
        <el-icon class="back-top-icon"><CaretTop /></el-icon>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CaretTop } from '@element-plus/icons-vue'
import { PageHeader } from '@/components/Common/PageHeader'
import '@/assets/styles/components/Common/SystemDataService.css'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()

// 页面头部标签
const headerTags = computed(() => [
  { type: 'primary' as const, text: '用户权限' },
  { type: 'success' as const, text: '系统配置' },
  { type: 'warning' as const, text: '审计监控' }
])

// 标签页管理
const inferActive = () => {
  const seg = (route.path.split('/')[2] || 'users')
  return seg
}

const activeKey = ref(inferActive())

watch(() => route.fullPath, () => {
  activeKey.value = inferActive()
})

function handleTabChange(name: string) {
  router.replace(`/system/${name}`)
}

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

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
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
