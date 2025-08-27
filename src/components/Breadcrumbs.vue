<template>
  <el-breadcrumb-item v-for="(m, idx) in crumbs" :key="idx">
    <router-link :to="m.path">{{ m.meta?.title || (m.name as string) || m.path }}</router-link>
  </el-breadcrumb-item>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const crumbs = computed(() => route.matched)
</script>
