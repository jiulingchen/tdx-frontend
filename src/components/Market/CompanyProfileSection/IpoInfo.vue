<template>
  <el-card class="info-card" shadow="never">
    <template #header>
      <div class="card-header">
        <span class="card-title">发行上市</span>
      </div>
    </template>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="上市日期">
            <el-tag type="success">{{ ipoInfo.listDate || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="首日开盘价(元)">
            <span class="price-text">{{ ipoInfo.firstOpen || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="首日收盘价(元)">
            <span class="price-text">{{ ipoInfo.firstClose || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="发行量(万股)">
            <span class="highlight-text">{{ ipoInfo.issueVolume || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="发行价(元)">
            <span class="price-text">{{ ipoInfo.issuePrice || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="面值(元)">{{ ipoInfo.faceValue || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行方式" :span="2">{{ ipoInfo.method || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行总市值(元)" :span="2">
            <span class="highlight-text">{{ ipoView.totalMv || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="主承销商" :span="2">{{ ipoInfo.underwriter || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-col>
    </el-row>
  </el-card>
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
    issueVolume: string
    totalMv: string
    // 添加缺失的可选字段
    issueVolumeUnit?: string
    issueVolumeAbs?: string
  }
  ipoView: {
    issueVolume: string
    totalMv: string
  }
}>()
</script>

<style scoped>
.info-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #ebeef5;
}

.card-header {
  display: flex;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.price-text {
  font-weight: 500;
  color: #e6a23c;
}

.highlight-text {
  font-weight: 500;
  color: #303133;
}
</style>
