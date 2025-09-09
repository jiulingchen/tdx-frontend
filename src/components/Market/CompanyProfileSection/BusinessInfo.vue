<template>
  <el-descriptions title="经营与简介" :column="1" border>
    <el-descriptions-item label="经营范围">
      <div class="block-pre">{{ businessInfo.scope || '-' }}</div>
    </el-descriptions-item>
    <el-descriptions-item label="主营业务">
      <div class="block-pre">{{ businessInfo.main || '-' }}</div>
    </el-descriptions-item>
    <el-descriptions-item label="公司简介">
      <div class="block-pre">{{ businessInfo.intro || '-' }}</div>
    </el-descriptions-item>
    <el-descriptions-item label="历史介绍">
      <div class="block-pre">{{ businessInfo.history || '-' }}</div>
    </el-descriptions-item>
  </el-descriptions>
</template>

<script setup lang="ts">
const props = defineProps<{
  businessInfo: {
    scope: string
    main: string
    intro: string
    history: string
  }
}>()
</script>

<style scoped>
.block-pre {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.5;
}
</style>