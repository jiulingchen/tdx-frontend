<template>
  <el-descriptions title="发行上市" :column="2" border>
    <el-descriptions-item label="上市日期">{{ ipoInfo.listDate || '-' }}</el-descriptions-item>
    <el-descriptions-item label="首日开盘价(元)">{{ ipoInfo.firstOpen || '-' }}</el-descriptions-item>
    <el-descriptions-item label="首日收盘价(元)">{{ ipoInfo.firstClose || '-' }}</el-descriptions-item>
    <el-descriptions-item label="首发发行量(股)">{{ ipoView.issueVolume || '-' }}</el-descriptions-item>
    <el-descriptions-item label="首发发行价(元)">{{ ipoInfo.issuePrice || '-' }}</el-descriptions-item>
    <el-descriptions-item label="首发面值(元)">{{ ipoInfo.faceValue || '-' }}</el-descriptions-item>
    <el-descriptions-item label="发行方式" :span="2">{{ ipoInfo.method || '-' }}</el-descriptions-item>
    <el-descriptions-item label="发行总市值(元)" :span="2">{{ ipoView.totalMv || '-' }}</el-descriptions-item>
    <el-descriptions-item label="主承销商" :span="2">{{ ipoInfo.underwriter || '-' }}</el-descriptions-item>
  </el-descriptions>
</template>

<script setup lang="ts">
const props = defineProps<{
  ipoInfo: {
    listDate: string
    firstOpen: string
    firstClose: string
    issuePrice: string
    faceValue: string
    method: string
    underwriter: string
  }
  ipoView: {
    issueVolume: string
    totalMv: string
  }
}>()
</script>