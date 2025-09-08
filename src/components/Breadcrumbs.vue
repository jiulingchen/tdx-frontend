<template>
  <el-breadcrumb-item v-for="(m, idx) in crumbs" :key="idx">
    <router-link :to="m.path">{{ getCrumbLabel(m) }}</router-link>
  </el-breadcrumb-item>
</template>

<script setup lang="ts">
import { useBreadcrumbs } from './Breadcrumbs.ts'
import './Breadcrumbs.css'

const { crumbs, getCrumbLabel } = useBreadcrumbs()
</script>