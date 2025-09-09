<template>
  <el-descriptions title="基本资料" :column="2" border>
    <el-descriptions-item label="公司名称" :span="2">{{ basicInfo.companyName || '-' }}</el-descriptions-item>
    <el-descriptions-item label="英文名称" :span="2">{{ basicInfo.englishName || '-' }}</el-descriptions-item>
    <el-descriptions-item label="证券简称">{{ basicInfo.shortName || '-' }}</el-descriptions-item>
    <el-descriptions-item label="证券代码">{{ basicInfo.code || '-' }}</el-descriptions-item>
    <el-descriptions-item label="行业类别" :span="2">{{ basicInfo.industry || '-' }}</el-descriptions-item>
    <el-descriptions-item label="上市日期">{{ basicInfo.listDate || '-' }}</el-descriptions-item>
    <el-descriptions-item label="成立日期">{{ basicInfo.foundDate || '-' }}</el-descriptions-item>
    <el-descriptions-item label="注册资本" :span="2">{{ basicInfo.capital || '-' }}</el-descriptions-item>
    <el-descriptions-item label="法人代表">{{ basicInfo.legal || '-' }}</el-descriptions-item>
    <el-descriptions-item label="公司董秘">{{ basicInfo.secretary || '-' }}</el-descriptions-item>
    <el-descriptions-item label="联系电话">{{ basicInfo.phone || '-' }}</el-descriptions-item>
    <el-descriptions-item label="传真">{{ basicInfo.fax || '-' }}</el-descriptions-item>
    <el-descriptions-item label="公司网址" :span="2">
      <el-link v-if="basicInfo.website" :href="formatUrl(basicInfo.website)" target="_blank">{{ basicInfo.website }}</el-link>
      <span v-else>-</span>
    </el-descriptions-item>
    <el-descriptions-item label="电子信箱" :span="2">{{ basicInfo.email || '-' }}</el-descriptions-item>
    <el-descriptions-item label="注册地址" :span="2">{{ basicInfo.regAddress || '-' }}</el-descriptions-item>
    <el-descriptions-item label="办公地址" :span="2">{{ basicInfo.officeAddress || '-' }}</el-descriptions-item>
    <el-descriptions-item label="会计事务所" :span="2">{{ basicInfo.auditFirm || '-' }}</el-descriptions-item>
  </el-descriptions>
</template>

<script setup lang="ts">
const props = defineProps<{
  basicInfo: {
    companyName: string
    englishName: string
    shortName: string
    code: string
    industry: string
    listDate: string
    foundDate: string
    capital: string
    legal: string
    secretary: string
    phone: string
    fax: string
    website: string
    email: string
    regAddress: string
    officeAddress: string
    auditFirm: string
  }
  formatUrl: (url: string) => string
}>()
</script>

<style scoped>
.block-pre {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.5;
}
</style>