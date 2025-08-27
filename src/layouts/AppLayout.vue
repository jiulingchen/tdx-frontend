<template>
  <el-container class="app-layout" :class="{ dark: isDark }">
    <el-aside width="220px" class="app-aside">
      <div class="brand">TDX</div>
      <el-menu :default-active="activePath" router class="app-menu">
        <el-menu-item index="/">首页</el-menu-item>
        <el-menu-item index="/market">市场数据</el-menu-item>
        <el-menu-item index="/table-demo">表格演示</el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="app-header">
        <div class="left">
          <el-breadcrumb separator="/">
            <Breadcrumbs />
          </el-breadcrumb>
        </div>
        <div class="right">
          <el-switch v-model="isDark" :active-text="isDark ? '暗黑' : '明亮'" @change="toggleDark" />
        </div>
      </el-header>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import 'element-plus/theme-chalk/dark/css-vars.css'

const route = useRoute()
const activePath = computed(() => route.path)
const isDark = ref(false)

const applyDark = (val: boolean) => {
  const root = document.documentElement
  if (val) root.classList.add('dark')
  else root.classList.remove('dark')
}
const toggleDark = (val: boolean) => {
  applyDark(val)
  try { localStorage.setItem('theme', val ? 'dark' : 'light') } catch {}
}

onMounted(() => {
  try {
    isDark.value = localStorage.getItem('theme') === 'dark'
  } catch {}
  applyDark(isDark.value)
})
</script>

<style scoped>
.app-layout { min-height: 100vh; }
.app-aside { border-right: 1px solid var(--el-border-color-light); }
.brand { height: 56px; display: flex; align-items: center; padding: 0 12px; font-weight: 700; }
.app-menu { border-right: none; }
.app-header { display: flex; align-items: center; justify-content: space-between; height: 56px; border-bottom: 1px solid var(--el-border-color-light); }
.app-main { padding: 16px; }
</style>
