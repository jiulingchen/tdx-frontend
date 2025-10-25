<template>
  <el-breadcrumb separator="/">
    <el-breadcrumb-item v-for="(m, idx) in crumbs" :key="idx">
      <router-link :to="m.path">{{ getCrumbLabel(m) }}</router-link>
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import {useBreadcrumbs} from '@/modules/layout/Breadcrumbs'

const { crumbs, getCrumbLabel } = useBreadcrumbs()
</script>
